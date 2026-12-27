package com.advanturesofediseu.game;

import java.io.*;
import java.util.regex.*;

// Media seeking works for both APK assets and verified replacements.
final class Slice {
    private static final Pattern RANGE=Pattern.compile("bytes=(\\d*)-(\\d*)",Pattern.CASE_INSENSITIVE);
    final long start,end;
    Slice(String range,long size) {
        if (range==null) { start=0; end=size-1; return; }
        Matcher m=RANGE.matcher(range);
        if (!m.matches()) throw new IllegalArgumentException();
        boolean tail=m.group(1).isEmpty();
        start=tail?Math.max(0,size-Long.parseLong(m.group(2))):Long.parseLong(m.group(1));
        end=tail||m.group(2).isEmpty()?size-1:Math.min(size-1,Long.parseLong(m.group(2)));
        if (start>end) throw new IllegalArgumentException();
    }
    long length() { return end-start+1; }
    InputStream stream(InputStream in) throws IOException {
        try {
            for (long left=start;left>0;) {
                long n=in.skip(left);
                if (n==0) { if (in.read()==-1) throw new EOFException(); n=1; }
                left-=n;
            }
        } catch (IOException e) { in.close(); throw e; }
        return new FilterInputStream(in) {
            long left=length();
            public int read() throws IOException {
                if (left==0) return -1;
                int b=super.read();
                if (b>=0) left--;
                return b;
            }
            public int read(byte[] b,int off,int len) throws IOException {
                if (left==0) return len==0?0:-1;
                int n=super.read(b,off,(int)Math.min(left,len));
                if (n>0) left-=n;
                return n;
            }
            public long skip(long n) throws IOException {
                long count=super.skip(Math.min(n,left)); left-=count; return count;
            }
            public int available() throws IOException { return (int)Math.min(super.available(),left); }
        };
    }
}
