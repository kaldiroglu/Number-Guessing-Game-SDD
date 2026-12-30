package dev.kaldiroglu.numbergame.web;

/** What is sent back: an HTTP status, the data, and a cookie or null. */
record Reply(int status, Object data, String cookie) {

    Reply(int status, Object data) {
        this(status, data, null);
    }
}
