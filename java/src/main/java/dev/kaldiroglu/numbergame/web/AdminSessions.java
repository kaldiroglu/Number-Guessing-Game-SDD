package dev.kaldiroglu.numbergame.web;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Remembers who has signed in as admin. After the correct password, the browser receives a random
 * token and sends it with every later request, so the password is not needed again.
 */
final class AdminSessions {

    private static final int TOKEN_BYTES = 32;

    private final SecureRandom random = new SecureRandom();
    private final Set<String> tokens = ConcurrentHashMap.newKeySet();

    String open() {
        byte[] bytes = new byte[TOKEN_BYTES];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        tokens.add(token);
        return token;
    }

    boolean isOpen(String token) {
        return tokens.contains(token);
    }

    /** Ends one sign-in. The admin stays signed in on other browsers. */
    void close(String token) {
        tokens.remove(token);
    }

    void closeAll() {
        tokens.clear();
    }
}
