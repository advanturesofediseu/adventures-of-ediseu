package com.advanturesofediseu.game;

import java.io.ByteArrayInputStream;
import java.util.Arrays;

public class AndroidAssets {
    private static final byte[] DATA = {0,1,2,3,4,5,6,7};
    private static void check(String path, String type, String range, int status, int first, int count)
            throws Exception {
        LocalAsset file = LocalAsset.open(new ByteArrayInputStream(DATA), path, range);
        if (!type.equals(file.mime) || file.status != status ||
                Integer.parseInt(file.headers.get("Content-Length")) != count ||
                !Arrays.equals(file.stream.readAllBytes(),Arrays.copyOfRange(DATA,first,first+count))) {
            throw new AssertionError(path+" "+range);
        }
    }
    public static void main(String[] args) throws Exception {
        check("game/index.html","text/html",null,200,0,8);
        check("game/campaign.js","application/javascript",null,200,0,8);
        check("game/atlas.webp","image/webp",null,200,0,8);
        check("game/Saba-Archer(1).glb","model/gltf-binary",null,200,0,8);
        check("game/audio/fx/song.mp3","audio/mpeg",null,200,0,8);
        check("game/audio/fx/song.mp3","audio/mpeg","bytes=2-5",206,2,4);
        check("game/audio/fx/song.mp3","audio/mpeg","bytes=5-",206,5,3);
        check("game/audio/fx/song.mp3","audio/mpeg","bytes=-3",206,5,3);
        check("game/audio/fx/song.mp3","audio/mpeg","bytes=5-99",206,5,3);
        check("game/audio/fx/song.mp3","audio/mpeg","bytes=8-",416,0,0);
        System.out.println("Offline game asset types and seekable audio passed");
    }
}
