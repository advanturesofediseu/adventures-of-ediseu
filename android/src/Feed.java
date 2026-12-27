package com.advanturesofediseu.game;

import java.io.*;
import java.net.*;
import javax.net.ssl.HttpsURLConnection;

// Native networking never consumes a URL from the WebView or the manifest.
// The existing release service publishes exact HTML bytes under pc/*.html.txt.
final class Feed {
    static final String ORIGIN="https://adventures-of-ediseu.adeptmoat32.chatgpt.site/";
    static InputStream get(String path, boolean manifest) throws IOException {
        HttpsURLConnection c=(HttpsURLConnection)new URL(ORIGIN+path).openConnection();
        c.setInstanceFollowRedirects(false);
        c.setUseCaches(false);
        c.setRequestProperty("Cache-Control","no-cache");
        c.setConnectTimeout(manifest?6000:10000);
        c.setReadTimeout(manifest?9000:20000);
        try {
            if (c.getResponseCode()!=200) throw new IOException("Release service unavailable");
            return new FilterInputStream(c.getInputStream()) {
                public void close() throws IOException { try { super.close(); } finally { c.disconnect(); } }
            };
        } catch(IOException e) { c.disconnect(); throw e; }
    }
    static byte[] latest() throws IOException { return ContentStore.read(get("pc/latest.json",true)); }
    static InputStream download(ContentStore.Entry e) throws IOException { return get(e.remotePath(),false); }
}
