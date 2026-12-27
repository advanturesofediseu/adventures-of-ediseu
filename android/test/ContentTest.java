package com.advanturesofediseu.game;

import java.io.*;
import java.nio.file.*;
import java.security.*;
import java.util.*;
import java.util.zip.*;
import org.json.*;
import static java.nio.charset.StandardCharsets.UTF_8;
import static com.advanturesofediseu.game.ContentStore.*;

public class ContentTest {
    static KeyPair signer;
    static String key;
    static byte[] bytes(String s) { return s.getBytes(UTF_8); }
    static InputStream data(String s) { return new ByteArrayInputStream(bytes(s)); }
    static String hash(byte[] b) throws Exception {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(b));
    }
    static byte[] fixture(int version,String extra) throws Exception {
        JSONArray list=new JSONArray();
        for (String name:new String[]{"index.html","save-menu.js","campaign.js","siege.html",extra}) {
            byte[] content=bytes(name.startsWith("campaign")?"code"+version:name);
            list.put(new JSONObject().put("name",name).put("bytes",content.length).put("sha",hash(content)));
        }
        String payload=new JSONObject().put("product","ediseu-game").put("version",version).put("format",1)
            .put("files",list).put("notes","Test").toString();
        Signature s=Signature.getInstance("Ed25519");
        s.initSign(signer.getPrivate());s.update(bytes(payload));
        return bytes(new JSONObject().put("payload",payload).put("signature",
            Base64.getEncoder().encodeToString(s.sign())).toString());
    }
    interface Action { void run() throws Exception; }
    static void fails(Action f) throws Exception {
        try { f.run();throw new AssertionError("Invalid input accepted"); }
        catch (Exception expected) {}
    }
    static void check(boolean ok) { if (!ok) throw new AssertionError(); }
    static void simulate(File dir) throws Exception {
        signer=KeyPairGenerator.getInstance("Ed25519").generateKeyPair();
        key=Base64.getEncoder().encodeToString(signer.getPublic().getEncoded());
        byte[] base=fixture(93,"art.webp");
        ContentStore store=new ContentStore(dir,name->data(name.equals("campaign.js")?"code93":name),base,key);
        Build old=store.boot(), update=store.parse(fixture(94,"art.webp"));
        check(old.version==93 && store.bytesNeeded(update)==6);
        fails(()->store.parse(bytes(new String(update.envelope,UTF_8).replace("Test","Untrusted"))));
        for (String invalid:new String[]{"../escape.js","file.apk","file.dex","http://bad.com/a.js","INDEX.html"})
            fails(()->store.parse(fixture(94,invalid)));
        fails(()->store.stage(old,old,e->data(""),n->{}));
        fails(()->store.stage(old,update,e->data("code9"),n->{}));
        fails(()->store.stage(old,update,e->data("code90"),n->{}));
        fails(()->store.stage(old,update,e->data("code94"),n->{if(n>0)throw new InterruptedIOException();}));
        fails(()->store.stage(old,update,e->{throw new IOException("Offline");},n->{}));
        check(store.boot().version==93);
        store.stage(old,update,e->data("code94"),n->{});
        check(store.boot().version==93 && store.failed(update)); // power lost during trial
        store.stage(old,update,e->data("code94"),n->{});
        store.reject(); // renderer reports failure
        check(store.boot().version==93);
        store.stage(old,update,e->data("code94"),n->{});
        check(new String(read(store.open(update.entries.get("campaign.js"))),UTF_8).equals("code94"));
        check(new String(read(store.open(old.entries.get("campaign.js"))),UTF_8).equals("code93"));
        store.confirm(old,update);
        check(store.boot().version==94 && !store.failed(update));
        Build last=store.parse(fixture(95,"art.webp"));
        store.stage(update,last,e->data("code95"),n->{});
        store.confirm(update,last);check(store.boot().version==95);
        fails(()->store.stage(last,update,e->data("code94"),n->{}));
        Files.write(new File(dir,last.entries.get("campaign.js").hash).toPath(),bytes("broken"));
        check(store.boot().version==94);
        check(new String(read(new Slice("bytes=2-4",7).stream(data("1234567"))),UTF_8).equals("345"));
        check(new String(read(new Slice("bytes=-2",7).stream(data("1234567"))),UTF_8).equals("67"));
        check(new String(read(new Slice("bytes=3-",7).stream(data("1234567"))),UTF_8).equals("4567"));
        fails(()->new Slice("bytes=7-",7));
        System.out.println("Signed delta, tamper, path, replay, interruption, rollback, offline boot and ranges passed");
    }
    public static void main(String[] args) throws Exception {
        File temp=new File(args[0]);
        simulate(new File(temp,"sim"));
        try (ZipFile apk=new ZipFile(args[1])) {
            byte[] release=read(apk.getInputStream(apk.getEntry("assets/release.json")));
            ContentStore store=new ContentStore(new File(temp,"apk"),
                n->apk.getInputStream(apk.getEntry("assets/game/"+n)),release,KEY);
            Build live=store.boot();
            int n=0;
            for (Entry entry:live.entries.values()) {
                check(!entry.remotePath().contains(".apk"));
                try (InputStream in=store.open(entry)) {
                    byte[] content=in.readAllBytes();
                    check(entry.size==content.length && hash(content).equals(entry.hash));
                }
                n++;
            }
            check(store.bytesNeeded(live)==0);
            // Also exercise the API 26 fallback verifier on this real manifest.
            java.security.Provider provider=Security.getProvider("SunEC");
            if (provider!=null) {
                Security.removeProvider("SunEC");
                try { check(store.parse(release).version==live.version); }
                finally { Security.addProvider(provider); }
            }
            System.out.println("Verified v"+live.version+" and all "+n+" APK files with both signature providers");
            if (args.length>=3) {
                byte[] baseline=Files.readAllBytes(Paths.get(args[2]));
                ContentStore prior=new ContentStore(new File(temp,"prior"),name->null,baseline,KEY);
                Build initial=prior.boot();
                long size=prior.bytesNeeded(live);
                List<String> changed=new ArrayList<>();
                prior.stage(initial,live,e->{
                    changed.add(e.name);
                    return args.length>3?new FileInputStream(new File(args[3],e.name)):store.open(e);
                },v->{});
                prior.confirm(initial,live);
                check(prior.boot().version==live.version);
                System.out.println("v"+initial.version+" -> v"+live.version+" delta "+size+" bytes "+changed);
            }
        }
    }
}
