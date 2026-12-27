package com.advanturesofediseu.game;

import android.app.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.Locale;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;

public final class GameActivity extends Activity {
    // Serialise filesystem commits across Activity recreation. No HTTP on UI.
    private static final ExecutorService IO=Executors.newSingleThreadExecutor();
    private final Handler ui=new Handler(Looper.getMainLooper());
    private FrameLayout root;
    private WebView view;
    private ContentStore store;
    private ContentStore.Build current, trial, offer;
    private String menuScript;
    private Dialog panel;
    private TextView detail;
    private ProgressBar meter;
    private boolean paused, committing, attached;
    private volatile boolean dead;
    private int token;
    private AtomicBoolean cancel;
    private Runnable timeout;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT>=28) {
            WindowManager.LayoutParams p=getWindow().getAttributes();
            p.layoutInDisplayCutoutMode=WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        if (Build.VERSION.SDK_INT>=33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,this::gameBack);
        root=new FrameLayout(this);
        root.setBackgroundColor(0xff100b08);
        setContentView(root);
        WebView.setWebContentsDebuggingEnabled(false);
        ServiceWorkerController.getInstance().getServiceWorkerWebSettings().setBlockNetworkLoads(true);
        TextView splash=label("Adventures of Ediseu",27,0xffedc187);
        root.addView(splash,-1,-1);
        IO.execute(()->{
            try {
                store=new ContentStore(new File(getNoBackupFilesDir(),"web-builds"),
                    name->getApplicationContext().getAssets().open("game/"+name),
                    ContentStore.read(getAssets().open("release.json")),ContentStore.KEY);
                menuScript=new String(ContentStore.read(getAssets().open("menu.js")), "UTF-8");
                ContentStore.Build selected;
                try { selected=store.boot(); }
                catch (IOException unavailable) { selected=store.bundled; }
                ContentStore.Build initial=selected;
                post(()->{ current=initial; launch(initial); check(false); });
            } catch (Exception e) {
                post(()->splash.setText("Could not open the bundled game."));
            }
        });
    }
    private void post(Runnable r) { ui.post(()->{if (!dead && !isFinishing()) r.run();}); }
    private void launch(ContentStore.Build b) {
        // Replace only the renderer. The original v86 HTTPS origin and DOM
        // storage survive every change of content, including a rollback.
        attached=false;
        destroyView();
        root.removeAllViews();
        WebView v=view=new WebView(this);
        v.setBackgroundColor(0xff100b08);
        WebSettings s=v.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        v.setWebChromeClient(new WebChromeClient());
        v.setWebViewClient(new LocalContent(this,store,b));
        root.addView(v,-1,-1);
        v.loadUrl(LocalContent.START);
        if (trial!=null) {
            timeout=()->{ if (v==view && trial!=null && !committing) rollback(); };
            ui.postDelayed(timeout,120000);
        }
        if (paused) v.onPause();
    }
    void loaded(WebView v) {
        if (v!=view) return;
        attached=true;
        v.evaluateJavascript(menuScript,null);
        if (trial!=null) probe(v); else badge();
    }
    private void badge() {
        if (attached && view!=null && trial==null)
            view.evaluateJavascript("if(window.ediseuUpdateBadge)window.ediseuUpdateBadge("+
                current.version+","+(offer==null?0:offer.version)+")",null);
    }
    // Don't accept a 200 response as a healthy game. Wait until the actual
    // scene, title renderer, models and input menu have finished starting.
    private void probe(WebView v) {
        if (v!=view || trial==null || committing || dead) return;
        v.evaluateJavascript("typeof ready!=='undefined' && ready && typeof mode!=='undefined' && mode==='title'"+
            " && document.documentElement.classList.contains('rendered') && "+
            "(document.documentElement.classList.contains('oath-ready')||!!document.querySelector('#menu button'))",
            ok->{
                if (v!=view || trial==null || committing || dead) return;
                if (!"true".equals(ok)) { ui.postDelayed(()->probe(v),500); return; }
                committing=true;
                ui.removeCallbacks(timeout);
                ContentStore.Build old=current, candidate=trial;
                IO.execute(()->{
                    try {
                        store.confirm(old,candidate);
                        post(()->{
                            committing=false; current=candidate; trial=offer=null;
                            if (view==null) launch(current);
                            dismissPanel(); badge(); toast("Updated to v"+current.version);
                        });
                    } catch (Exception failed) { post(()->{committing=false;rollback();}); }
                });
            });
    }
    private void rollback() {
        if (trial==null || committing) return;
        ui.removeCallbacks(timeout);
        trial=offer=null;
        IO.execute(()->{try { store.reject(); } catch (IOException ignored) {}});
        launch(current);
        dismissPanel();
        toast("Update could not start. Restored v"+current.version);
    }
    void rendererLost(WebView v) {
        if (v!=view) return;
        destroyView();
        if (committing) return;
        if (trial!=null) { rollback(); return; }
        ++token;
        if (cancel!=null) cancel.set(true);
        dialog("Game paused","The game window closed. Reopen your last save.",false,
            "Reopen",()->{dismissPanel();launch(current);},null,null);
    }
    void checkFromTitle(WebView v) {
        if (view!=v || panel!=null || trial!=null) return;
        v.evaluateJavascript("typeof mode!=='undefined'&&mode==='title'",ok->{
            if (view==v && "true".equals(ok) && panel==null) check(true);
        });
    }
    // Startup checks never delay offline play. The offer is only visible at
    // the title screen. A player can also request a fresh check there.
    private void check(boolean interactive) {
        int id=++token;
        ContentStore.Build live=current;
        if (interactive) dialog("Game updates","Checking for new content…",true,
            null,null,"Back",this::cancelCheck);
        IO.execute(()->{
            try {
                ContentStore.Build next=store.parse(Feed.latest());
                boolean newer=next.version>live.version;
                boolean failed=newer && store.failed(next);
                long bytes=interactive && newer?store.bytesNeeded(next):0;
                post(()->{
                    if (token!=id) return;
                    offer=newer && (!failed||interactive)?next:null;
                    badge();
                    if (!interactive) return;
                    if (!newer) { message("Up to date","Playing v"+live.version); return; }
                    String line=failed?"The last attempt did not start. Try again?\n\n":"";
                    dialog("Update to v"+next.version,line+next.notes+"\n\n"+size(bytes)+
                        " of game content. Your saves stay on this device.",false,
                        "Update now",()->apply(next,bytes),"Later",this::cancelCheck);
                });
            } catch (Exception e) {
                post(()->{ if (id==token && interactive)
                    message("Playing v"+live.version,"Could not verify the update service. You can keep playing offline."); });
            }
        });
    }
    private void cancelCheck() {
        ++token;
        if (cancel!=null) cancel.set(true);
        dismissPanel();
    }
    private void apply(ContentStore.Build next, long bytes) {
        int id=++token;
        ContentStore.Build live=current;
        AtomicBoolean stop=cancel=new AtomicBoolean();
        dialog("Updating to v"+next.version,"Preparing game files…",true,null,null,"Cancel",this::cancelCheck);
        meter.setIndeterminate(false);
        meter.setMax(1000);
        IO.execute(()->{
            try {
                final long[] last={0};
                store.stage(live,next,Feed::download,n->{
                    if (stop.get() || dead) throw new InterruptedIOException();
                    long now=SystemClock.elapsedRealtime();
                    if (n!=bytes && now-last[0]<100) return;
                    last[0]=now;
                    post(()->{
                        if (id==token && meter!=null) {
                            meter.setProgress((int)(1000*n/Math.max(1,bytes)));
                            detail.setText(size(n)+"  /  "+size(bytes));
                        }
                    });
                });
                post(()->{
                    if (id!=token || stop.get()) { IO.execute(()->{try {store.reject();}catch(IOException ignored){}}); return; }
                    cancel=null;
                    trial=next;
                    dialog("Opening v"+next.version,"Checking the updated game…",true,null,null,null,null);
                    launch(trial);
                });
            } catch (Exception e) {
                post(()->{ if (id==token) message("Update paused",
                    ("Insufficient storage".equals(e.getMessage())?"Free some storage and retry. ":"Download or verification failed. ")+
                    "Version "+live.version+" is still available."); });
            }
        });
    }

    private static String size(long b) {
        return String.format(Locale.US,b>=1048576?"%.1f MB":"%.1f KB",b/(b>=1048576?1048576.0:1024.0));
    }
    private int dp(int n) { return Math.round(n*getResources().getDisplayMetrics().density); }
    private TextView label(String text, int sp, int tint) {
        TextView t=new TextView(this);
        t.setText(text); t.setTextColor(tint); t.setTextSize(sp);
        t.setTypeface(Typeface.SERIF); t.setGravity(Gravity.CENTER);
        return t;
    }
    private GradientDrawable surface(int color, int line) {
        GradientDrawable bg=new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,
            new int[]{color,0xff160d09});
        bg.setStroke(dp(1),line);
        bg.setCornerRadius(dp(3));
        return bg;
    }
    private void button(LinearLayout row,String name,Runnable action,boolean primary) {
        if (name==null) return;
        TextView t=label(name,16,primary?0xffffdaa0:0xffe5c8a9);
        t.setBackground(surface(primary?0xff72341d:0xff302019,primary?0xffdea85a:0xff775135));
        t.setPadding(dp(17),0,dp(17),0);
        t.setFocusable(true);
        t.setOnClickListener(v->action.run());
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-2,dp(46));
        lp.setMargins(dp(5),dp(12),dp(5),0);
        row.addView(t,lp);
    }
    private void toast(String text) { Toast.makeText(this,text,Toast.LENGTH_LONG).show(); }
    private void dismissPanel() {
        if (panel!=null) panel.dismiss();
        panel=null; meter=null;
    }
    private void message(String heading,String text) {
        dialog(heading,text,false,null,null,"Back to game",this::cancelCheck);
    }
    private void dialog(String heading,String body,boolean progress,String yes,Runnable accept,
                        String no,Runnable decline) {
        dismissPanel();
        panel=new Dialog(this,android.R.style.Theme_Material_Dialog_NoActionBar);
        panel.setCancelable(decline!=null);
        panel.setCanceledOnTouchOutside(false);
        if (decline!=null) panel.setOnCancelListener(d->decline.run());
        LinearLayout content=new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(dp(22),dp(16),dp(22),dp(16));
        content.setBackground(surface(0xff392015,0xffbc8347));
        content.addView(label(heading,23,0xffffd692),-1,-2);
        detail=label(body,15,0xfff3dac1);
        detail.setPadding(0,dp(10),0,dp(8));
        ScrollView scroll=new ScrollView(this);
        scroll.addView(detail);
        content.addView(scroll,new LinearLayout.LayoutParams(-1,-2,1));
        if (progress) {
            meter=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);
            meter.setIndeterminate(true);
            meter.setProgressTintList(android.content.res.ColorStateList.valueOf(0xffe4ad6a));
            content.addView(meter,-1,dp(12));
        }
        LinearLayout row=new LinearLayout(this);
        row.setGravity(Gravity.CENTER);
        button(row,no,decline,false);
        button(row,yes,accept,true);
        content.addView(row,-1,-2);
        panel.setContentView(content);
        Window w=panel.getWindow();
        w.setBackgroundDrawableResource(android.R.color.transparent);
        w.setDimAmount(.64f);
        panel.show();
        w.setLayout(Math.min(dp(500),getResources().getDisplayMetrics().widthPixels-dp(44)),-2);
    }

    @Override public void onBackPressed() { gameBack(); }
    private void gameBack() {
        if (view==null || panel!=null) return;
        view.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open]');"+
            "if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true}))&&d.open)d.close();return true}"+
            "if(typeof mode==='undefined'||mode==='title')return false;"+
            "for(const type of ['keydown','keyup'])document.body.dispatchEvent(new KeyboardEvent(type,"+
            "{code:'Escape',key:'Escape',bubbles:true,cancelable:true}));return true})()",
            handled->{if ("false".equals(handled)) moveTaskToBack(true);});
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|
            View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }
    @Override protected void onPause() {
        paused=true;
        if (view!=null) {
            view.evaluateJavascript("if(typeof mode!=='undefined'&&mode==='play'){"+
                "if(typeof checkpoint==='function')checkpoint();menu('pause')}",null);
            view.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        paused=false;
        if (view!=null) view.onResume();
    }
    private void destroyView() {
        if (view!=null) {
            WebView old=view; view=null;
            root.removeView(old); old.destroy();
        }
    }
    @Override protected void onDestroy() {
        dead=true; ++token;
        if (cancel!=null) cancel.set(true);
        ui.removeCallbacksAndMessages(null);
        dismissPanel(); destroyView();
        super.onDestroy();
    }
}
