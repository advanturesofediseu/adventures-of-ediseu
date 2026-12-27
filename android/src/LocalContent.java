package com.advanturesofediseu.game;

import android.webkit.*;
import android.net.Uri;
import java.io.*;
import java.util.*;

final class LocalContent extends WebViewClient {
    static final String ORIGIN="https://appassets.androidplatform.net";
    static final String START=ORIGIN+"/game/index.html";
    static final String CHECK=ORIGIN+"/updates";
    final ContentStore.Build build;
    final ContentStore store;
    final GameActivity owner;

    LocalContent(GameActivity owner, ContentStore store, ContentStore.Build build) {
        this.owner=owner; this.store=store; this.build=build;
    }

    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        String url=r.getUrl().toString();
        if (CHECK.equals(url) && r.isForMainFrame() && r.hasGesture())
            owner.checkFromTitle(v);
        return !r.isForMainFrame() || !(START.equals(url) || (ORIGIN+"/game/siege.html").equals(url));
    }
    @Override public void onPageFinished(WebView v,String url) {
        if (START.equals(url)) owner.loaded(v);
    }
    @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail detail) {
        owner.rendererLost(v);
        return true;
    }

    private static String type(String path) {
        switch (path.substring(path.lastIndexOf('.')+1).toLowerCase(Locale.ROOT)) {
            case "html":return "text/html";
            case "js":return "application/javascript";
            case "css":return "text/css";
            case "mp3":return "audio/mpeg";
            case "webp":return "image/webp";
            case "png":return "image/png";
            case "woff2":return "font/woff2";
            case "glb":return "model/gltf-binary";
            default:return "text/plain";
        }
    }
    private static WebResourceResponse error(int status, long size) {
        Map<String,String> h=new HashMap<>();
        if (status==416) h.put("Content-Range","bytes */"+size);
        return new WebResourceResponse("text/plain","UTF-8",status,status==416?"Range Not Satisfiable":"Not Found",
            h,new ByteArrayInputStream(new byte[0]));
    }
    // The WebView gets only files in this exact signed inventory. Never
    // return null on an unknown path, which would allow a network fallback.
    @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
        Uri url=req.getUrl();
        String path=url.getPath();
        if (!"https".equals(url.getScheme()) || !"appassets.androidplatform.net".equals(url.getAuthority())
                || path==null || !path.startsWith("/game/") || !"GET".equals(req.getMethod())) return error(404,0);
        ContentStore.Entry entry=build.entries.get(path.substring(6));
        if (entry==null) return error(404,0);
        String range=null;
        for (Map.Entry<String,String> h:req.getRequestHeaders().entrySet())
            if ("Range".equalsIgnoreCase(h.getKey())) range=h.getValue();
        Map<String,String> headers=new HashMap<>();
        headers.put("Cache-Control","no-store");
        headers.put("X-Content-Type-Options","nosniff");
        headers.put("Accept-Ranges","bytes");
        String mime=type(entry.name);
        boolean text=mime.startsWith("text/")||mime.equals("application/javascript");
        if ("text/html".equals(mime))
            headers.put("Content-Security-Policy","default-src 'self'; style-src 'self' 'unsafe-inline'; "+
                "img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; base-uri 'none'; "+
                "worker-src 'none'; frame-src 'none'; form-action 'none'");
        try {
            Slice slice=new Slice(range,entry.size);
            if (range!=null) headers.put("Content-Range","bytes "+slice.start+"-"+slice.end+"/"+entry.size);
            headers.put("Content-Length",Long.toString(slice.length()));
            return new WebResourceResponse(mime,text?"UTF-8":null,range==null?200:206,
                range==null?"OK":"Partial Content",headers,slice.stream(store.open(entry)));
        } catch (IllegalArgumentException ex) { return error(416,entry.size); }
          catch (IOException ex) { return error(404,0); }
    }
}
