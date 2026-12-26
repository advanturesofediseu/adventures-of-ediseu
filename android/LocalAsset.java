package com.advanturesofediseu.game;

import java.io.ByteArrayInputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

// APK AssetInputStreams report the exact remaining byte count. Stream audio
// ranges directly from the archive so seeking never copies an entire track.
final class LocalAsset {
    final Map<String,String> headers = new HashMap<>();
    String mime, encoding, reason = "OK";
    int status = 200;
    InputStream stream;

    static LocalAsset open(InputStream in, String path, String range) throws IOException {
        try {
            return new LocalAsset(in, path, range);
        } catch (IOException | RuntimeException e) {
            in.close();
            throw e;
        }
    }

    private LocalAsset(InputStream in, String path, String range) throws IOException {
        stream = in;
        switch (path.substring(path.lastIndexOf('.') + 1)) {
            case "js": mime="application/javascript"; encoding="UTF-8"; break;
            case "html": mime="text/html"; encoding="UTF-8"; break;
            case "css": mime="text/css"; encoding="UTF-8"; break;
            case "webp": mime="image/webp"; break;
            case "png": mime="image/png"; break;
            case "glb": mime="model/gltf-binary"; break;
            case "woff2": mime="font/woff2"; break;
            case "mp3": mime="audio/mpeg"; break;
            default: mime="application/octet-stream";
        }
        long length = in.available();
        headers.put("Content-Length", Long.toString(length));
        headers.put("Cache-Control","no-store");
        if (!mime.equals("audio/mpeg")) return;
        headers.put("Accept-Ranges", "bytes");
        if (range == null || !range.startsWith("bytes=") || range.contains(",")) return;
        String spec=range.substring(6);
        int dash=spec.indexOf('-');
        if (dash < 0) return;
        long start,end;
        try {
            start = dash == 0 ? Math.max(0, length-Long.parseLong(spec.substring(1))) :
                Long.parseLong(spec.substring(0,dash));
            end = dash==0 || dash==spec.length()-1 ? length-1 :
                Math.min(length-1, Long.parseLong(spec.substring(dash+1)));
        } catch (NumberFormatException e) { return; }
        if (start < 0 || start > end || start >= length) {
            in.close();
            stream = new ByteArrayInputStream(new byte[0]);
            status = 416; reason = "Range Not Satisfiable";
            headers.put("Content-Length","0");
            headers.put("Content-Range","bytes */"+length);
            return;
        }
        long offset = start;
        while (offset > 0) {
            long n = in.skip(offset);
            if (n <= 0) throw new IOException("Cannot seek in "+path);
            offset -= n;
        }
        final long count=end-start+1;
        status=206; reason="Partial Content";
        headers.put("Content-Range","bytes "+start+"-"+end+"/"+length);
        headers.put("Content-Length", Long.toString(count));
        if (end == length-1) return;
        stream = new FilterInputStream(in) {
            long left = count;
            @Override public int read() throws IOException {
                if (left==0) return -1;
                int n=super.read();
                if (n>=0) left--;
                return n;
            }
            @Override public int read(byte[] data, int off, int len) throws IOException {
                if (len==0) return 0;
                if (left==0) return -1;
                int n=super.read(data,off,(int)Math.min(len,left));
                if (n>0) left-=n;
                return n;
            }
            @Override public int available() throws IOException {
                return (int)Math.min(super.available(),left);
            }
        };
    }
}
