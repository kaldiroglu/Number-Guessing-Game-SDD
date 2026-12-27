package dev.kaldiroglu.numbergame.web;

/** A request that cannot be fulfilled. The browser receives the HTTP status and the code. */
final class RequestProblem extends RuntimeException {

    private static final long serialVersionUID = 1L;

    private final int status;

    RequestProblem(int status, String code) {
        super(code);
        this.status = status;
    }

    static RequestProblem badRequest(String code) {
        return new RequestProblem(400, code);
    }

    int status() {
        return status;
    }
}
