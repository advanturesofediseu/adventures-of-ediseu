package com.advanturesofediseu.game;

import java.io.*;
import java.net.*;
import javax.net.ssl.HttpsURLConnection;

// Native networking never consumes a URL from the WebView or the manifest.
// The existing release service publishes exact HTML bytes under pc/*.html.txt.
final class Feed {
    static final String ORIGIN="https://adventures-of-ediseu.adeptmoat32.chatgpt.site/";
    // Retry transient connections only. Invalid content and TLS failures
    // must still fail closed. A manual retry reuses already verified files.
    private static final class TransientFailure extends IOException {}
    static InputStream get(String path, boolean manifest) throws IOException {
        for (int attempt=0;;attempt++) {
            try { return connect(path,manifest); }
            catch (TransientFailure | SocketTimeoutException | SocketException ex) {
                if (attempt >= (manifest ? 1 : 2)) throw ex;
                try { Thread.sleep(650L << attempt); }
                catch (InterruptedException stop) {
                    Thread.currentThread().interrupt();
                    throw new InterruptedIOException("Check interrupted");
                }
            }
        }
    }
    private static InputStream connect(String path, boolean manifest) throws IOException {
        HttpsURLConnection c=(HttpsURLConnection)new URL(ORIGIN+path).openConnection();
        c.setInstanceFollowRedirects(false);
        c.setUseCaches(false);
        c.setRequestProperty("Cache-Control","no-cache");
        c.setConnectTimeout(manifest?6000:10000);
        c.setReadTimeout(manifest?9000:20000);
        try {
            int status=c.getResponseCode();
            if (status==408 || status==429 || status>=500) throw new TransientFailure();
            if (status!=200) throw new IOException("Release service unavailable");
            return new FilterInputStream(c.getInputStream()) {
                public void close() throws IOException { try { super.close(); } finally { c.disconnect(); } }
            };
        } catch(IOException e) { c.disconnect(); throw e; }
    }
    static byte[] latest() throws IOException { return ContentStore.read(get("pc/latest.json",true)); }
    static InputStream download(ContentStore.Entry e) throws IOException { return get(e.remotePath(),false); }
}
