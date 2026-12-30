package dev.kaldiroglu.numbergame.web;

import com.sun.net.httpserver.HttpExchange;
import dev.kaldiroglu.numbergame.game.PlayerName;
import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** One request from the browser, with the parts that GameServer and AdminRequests need. */
final class Request {

    static final String ADMIN_COOKIE = "admin";

    private static final int MAX_BODY_BYTES = 10_000;

    private final HttpExchange exchange;
    private final List<String> path;

    Request(HttpExchange exchange) {
        this.exchange = exchange;
        this.path = List.of(exchange.getRequestURI().getPath().substring(1).split("/"));
    }

    /**
     * Checks the method and the address. In the pattern, {id} stands for any text, for example
     * "/api/games/{id}/guesses".
     */
    boolean is(String method, String pattern) {
        List<String> expected = List.of(pattern.substring(1).split("/"));
        if (!exchange.getRequestMethod().equals(method) || expected.size() != path.size()) {
            return false;
        }
        for (int i = 0; i < path.size(); i++) {
            if (!expected.get(i).equals("{id}") && !expected.get(i).equals(path.get(i))) {
                return false;
            }
        }
        return true;
    }

    /** Checks whether the address is this one or continues it, for example "/api/admin/players" for "/api/admin". */
    boolean isUnder(String start) {
        List<String> expected = List.of(start.substring(1).split("/"));
        return path.size() >= expected.size() && path.subList(0, expected.size()).equals(expected);
    }

    /** The part of the address at this position, counted from 0. */
    String pathPart(int position) {
        return path.get(position);
    }

    /** The JSON object that the browser sent. */
    JsonNode body() throws IOException {
        byte[] bytes = exchange.getRequestBody().readNBytes(MAX_BODY_BYTES + 1);
        if (bytes.length > MAX_BODY_BYTES) {
            throw RequestProblem.badRequest("TOO_LONG");
        }
        try {
            JsonNode body = JsonMapper.shared().readTree(bytes);
            if (body.isObject()) {
                return body;
            }
        } catch (JacksonException e) {
            // Falls through to the same reply as any other wrong body.
        }
        throw RequestProblem.badRequest("NOT_UNDERSTOOD");
    }

    /** A text in the body, or an empty text if it is missing. */
    static String text(JsonNode body, String field) {
        return body.path(field).asString("");
    }

    /** The text as the name of a player, if it is allowed. */
    static PlayerName playerName(String text) {
        if (!PlayerName.isAllowed(text)) {
            throw RequestProblem.badRequest("NAME_LENGTH");
        }
        return new PlayerName(text);
    }

    /** A value after the question mark of the address, or an empty text if it is missing. */
    String parameter(String name) {
        String query = exchange.getRequestURI().getRawQuery();
        if (query != null) {
            for (String pair : query.split("&")) {
                if (pair.startsWith(name + "=")) {
                    return URLDecoder.decode(pair.substring(name.length() + 1), StandardCharsets.UTF_8);
                }
            }
        }
        return "";
    }

    /** The token that a signed-in admin's browser sends, or an empty text. */
    String adminToken() {
        for (String header : exchange.getRequestHeaders().getOrDefault("Cookie", List.of())) {
            for (String cookie : header.split(";\\s*")) {
                if (cookie.startsWith(ADMIN_COOKIE + "=")) {
                    return cookie.substring(ADMIN_COOKIE.length() + 1);
                }
            }
        }
        return "";
    }
}
