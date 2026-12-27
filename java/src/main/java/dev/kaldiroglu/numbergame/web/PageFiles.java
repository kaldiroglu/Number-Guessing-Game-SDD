package dev.kaldiroglu.numbergame.web;

import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.io.InputStream;
import java.util.Map;

/**
 * The files of the pages. Only the files listed here can be requested, so no address can reach
 * another file on the host's computer.
 */
final class PageFiles {

    private record PageFile(String name, String type) {
    }

    private static final Map<String, PageFile> FILES = Map.of(
            "/", new PageFile("index.html", "text/html"),
            "/app.js", new PageFile("app.js", "text/javascript"),
            "/style.css", new PageFile("style.css", "text/css"),
            "/en.json", new PageFile("en.json", "application/json"),
            "/tr.json", new PageFile("tr.json", "application/json"));

    boolean contains(String path) {
        return FILES.containsKey(path);
    }

    void send(String path, HttpExchange exchange) throws IOException {
        PageFile file = FILES.get(path);
        byte[] bytes;
        try (InputStream content = PageFiles.class.getResourceAsStream("/web/" + file.name())) {
            bytes = content.readAllBytes();
        }
        exchange.getResponseHeaders().set("Content-Type", file.type() + "; charset=utf-8");
        exchange.sendResponseHeaders(200, bytes.length);
        exchange.getResponseBody().write(bytes);
    }
}
