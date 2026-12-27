package com.advanturesofediseu.game;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.*;
import java.util.regex.Pattern;
import org.json.*;
import net.i2p.crypto.eddsa.EdDSAEngine;
import net.i2p.crypto.eddsa.EdDSAPublicKey;

import static java.nio.charset.StandardCharsets.UTF_8;

/**
 * Single writer (the update executor). Each WebView holds its own immutable
 * Build so a page can never load half an update. Only web data is accepted.
 */
final class ContentStore {
    static final String KEY = "MCowBQYDK2VwAyEAas430x/80grz3fVsvjdFjJu8OuCtVu+x4Ia/WA+K51Y=";
    private static final Pattern WEB = Pattern.compile(
        "([a-z0-9_-]+/)*[a-z0-9_() -][a-z0-9_(). -]*\\.(html|css|js|png|webp|woff2|mp3|glb|txt)",
        Pattern.CASE_INSENSITIVE);
    interface Assets { InputStream open(String path) throws IOException; }
    interface Download { InputStream get(Entry entry) throws IOException; }
    interface Progress { void report(long bytes) throws IOException; }

    static final class Entry {
        final String name, hash;
        final long size;
        Entry(JSONObject obj) throws Exception {
            name = obj.getString("name");
            hash = obj.getString("sha");
            size = obj.getLong("bytes");
            if (name.length() > 145 || !WEB.matcher(name).matches()
                || !hash.matches("[0-9a-f]{64}") || size < 1 || size > (128L << 20)
                || size != obj.getDouble("bytes")) throw new IOException("Invalid web file");
        }
        String remotePath() {
            String path = name.endsWith(".html") ? "pc/" + name + ".txt" : name;
            return path.replace(" ", "%20") + "?rev=" + hash.substring(0,16);
        }
    }

    static final class Build {
        final byte[] envelope;
        final int version;
        final String notes;
        final Map<String,Entry> entries;

        Build(byte[] raw, String key) throws Exception {
            if (raw.length > 1500000) throw new IOException("Manifest too large");
            JSONObject doc = new JSONObject(new String(raw, UTF_8));
            byte[] payload = doc.getString("payload").getBytes(UTF_8);
            byte[] sig = Base64.getDecoder().decode(doc.getString("signature"));
            X509EncodedKeySpec spec = new X509EncodedKeySpec(Base64.getDecoder().decode(key));
            Signature verifier;
            try {
                verifier = Signature.getInstance("Ed25519");
                verifier.initVerify(KeyFactory.getInstance("Ed25519").generatePublic(spec));
            } catch (GeneralSecurityException unsupported) {
                // Older WebView devices lack an Ed25519 JCA provider.
                verifier = new EdDSAEngine();
                verifier.initVerify(new EdDSAPublicKey(spec));
            }
            verifier.update(payload);
            if (sig.length != 64 || !verifier.verify(sig)) throw new SignatureException("Release signature");
            JSONObject m = new JSONObject(new String(payload, UTF_8));
            version = m.getInt("version");
            notes = m.getString("notes");
            JSONArray list = m.getJSONArray("files");
            if (!"ediseu-game".equals(m.getString("product")) || m.getInt("format") != 1
                || version < 59 || version != m.getDouble("version") || notes.length() > 3000
                || list.length() > 5000) throw new IOException("Incompatible release");
            Map<String,Entry> map = new LinkedHashMap<>();
            Set<String> names = new HashSet<>();
            long total = 0;
            for (int i=0; i<list.length(); i++) {
                Entry e = new Entry(list.getJSONObject(i));
                if (!names.add(e.name.toLowerCase(Locale.ROOT)) || (total += e.size) > (1L << 30))
                    throw new IOException("Invalid game inventory");
                map.put(e.name,e);
            }
            for (String required : new String[]{"index.html","campaign.js","save-menu.js","siege.html"})
                if (!map.containsKey(required)) throw new IOException("Incomplete release");
            entries = Collections.unmodifiableMap(map);
            envelope = raw.clone();
        }
    }

    private final File root, active, trial, rejected, previous, part;
    private final Assets apk;
    private final String key;
    final Build bundled;
    private final Map<String,String> packaged = new HashMap<>();

    ContentStore(File dir, Assets assets, byte[] manifest, String publicKey) throws Exception {
        root = dir;
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("Storage unavailable");
        apk = assets;
        key = publicKey;
        bundled = parse(manifest);
        for (Entry e : bundled.entries.values()) packaged.put(e.hash,e.name);
        active = new File(dir,"current");
        trial = new File(dir,"trial");
        rejected = new File(dir,"rejected");
        previous = new File(dir,"previous");
        part = new File(dir,"download.part");
    }

    Build parse(byte[] raw) throws Exception { return new Build(raw,key); }
    static byte[] read(InputStream source) throws IOException {
        try (InputStream in=source; ByteArrayOutputStream b=new ByteArrayOutputStream()) {
            byte[] buf = new byte[8192];
            for (int n; (n=in.read(buf))!=-1;) {
                if (b.size()+n > 1500000) throw new IOException("Oversized manifest");
                b.write(buf,0,n);
            }
            return b.toByteArray();
        }
    }
    private Build readBuild(File f) {
        try { return parse(read(new FileInputStream(f))); }
        catch (Exception invalid) { return null; }
    }
    private static void replace(File from, File to) throws IOException {
        Files.move(from.toPath(), to.toPath(), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }
    private void write(Build b, File f) throws IOException {
        File tmp = new File(root,"manifest.part");
        try (FileOutputStream out = new FileOutputStream(tmp)) {
            out.write(b.envelope);
            out.getFD().sync();
        }
        replace(tmp,f);
    }

    // Blob names are strictly SHA-256 digests. Paths from the page are never
    // concatenated into filesystem names. Unchanged assets stream from the APK.
    InputStream open(Entry e) throws IOException {
        String original = packaged.get(e.hash);
        return original == null ? new FileInputStream(new File(root,e.hash)) : apk.open(original);
    }
    private static void verify(InputStream in, Entry e, OutputStream out, Progress progress, long start)
        throws Exception {
        MessageDigest dig = MessageDigest.getInstance("SHA-256");
        byte[] buf = new byte[65536];
        long count = 0;
        for (int n; (n=in.read(buf)) != -1;) {
            if ((count+=n) > e.size) throw new IOException("File exceeded signed size");
            dig.update(buf,0,n);
            if (out != null) out.write(buf,0,n);
            if (progress != null) progress.report(start+count);
        }
        StringBuilder hex = new StringBuilder(64);
        for (byte b:dig.digest()) hex.append(Character.forDigit((b>>4)&15,16)).append(Character.forDigit(b&15,16));
        if (count != e.size || !e.hash.contentEquals(hex)) throw new IOException("Corrupt content: "+e.name);
    }
    private boolean present(Entry e) {
        if (packaged.containsKey(e.hash)) return true; // protected by APK signing
        File file = new File(root,e.hash);
        if (file.length()!=e.size) return false;
        try (InputStream stream = open(e)) {
            verify(stream,e,null,null,0);
            return true;
        } catch (Exception ignored) { return false; }
    }
    private boolean usable(Build b) {
        if (b == null || b.version < bundled.version) return false;
        for (Entry e:b.entries.values()) if (!present(e)) return false;
        return true;
    }

    // An interrupted trial never displaced the last good build. Keep one
    // prior manifest and its blobs for recovery from later storage damage.
    Build boot() throws IOException {
        part.delete();
        if (trial.exists()) replace(trial,rejected);
        Build live=readBuild(active), old=readBuild(previous);
        if (!usable(live)) {
            live = usable(old) ? old : bundled;
            write(live,active);
            previous.delete();
            old = null;
        }
        Set<String> keep = new HashSet<>();
        for (Build b:new Build[]{live,old}) if (b!=null)
            for (Entry e:b.entries.values()) keep.add(e.hash);
        File[] all=root.listFiles();
        if (all!=null) for (File f:all)
            if (f.getName().matches("[0-9a-f]{64}") && !keep.contains(f.getName())) f.delete();
        return live;
    }
    boolean failed(Build b) {
        Build fail = readBuild(rejected);
        return fail!=null && b.version==fail.version;
    }
    private List<Entry> missing(Build b) {
        List<Entry> work = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        for (Entry e:b.entries.values()) if (seen.add(e.hash) && !present(e)) work.add(e);
        return work;
    }
    long bytesNeeded(Build b) {
        long n=0;
        for (Entry e:missing(b)) n+=e.size;
        return n;
    }
    void stage(Build running, Build next, Download source, Progress progress) throws Exception {
        if (next.version<=running.version || next.version<=bundled.version || trial.exists())
            throw new IOException("Stale release");
        List<Entry> work = missing(next);
        long total=0, done=0;
        for (Entry e:work) total+=e.size;
        if (root.getUsableSpace()<total+4*1024*1024) throw new IOException("Insufficient storage");
        try {
            for (Entry e:work) {
                progress.report(done);
                try (InputStream in=source.get(e); FileOutputStream out=new FileOutputStream(part)) {
                    verify(in,e,out,progress,done);
                    out.getFD().sync();
                }
                replace(part,new File(root,e.hash));
                done+=e.size;
            }
            progress.report(done);
            write(next,trial);
        } finally { part.delete(); }
    }
    void confirm(Build running, Build next) throws IOException {
        Build pending=readBuild(trial);
        if (pending==null || !Arrays.equals(pending.envelope,next.envelope))
            throw new IOException("Trial mismatch");
        write(running,previous);
        replace(trial,active);
        rejected.delete();
    }
    void reject() throws IOException { if (trial.exists()) replace(trial,rejected); }
}
