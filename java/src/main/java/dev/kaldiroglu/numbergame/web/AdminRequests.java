package dev.kaldiroglu.numbergame.web;

import dev.kaldiroglu.numbergame.admin.AdminPassword;
import dev.kaldiroglu.numbergame.admin.PasswordChange;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.history.GameHistory;
import java.io.IOException;
import tools.jackson.databind.JsonNode;

/**
 * Answers every address under /api/admin. The sign-in is checked once, before the address is looked up, so
 * a new address is protected without any further work.
 */
final class AdminRequests {

    private final GameHistory history;
    private final AdminPassword password;
    private final AdminSessions sessions = new AdminSessions();

    AdminRequests(GameHistory history, AdminPassword password) {
        this.history = history;
        this.password = password;
    }

    Reply replyTo(Request request) throws IOException {
        // Only these two work without a sign-in.
        if (request.is("POST", "/api/admin/sign-in")) {
            return signIn(Request.text(request.body(), "password"));
        } else if (request.is("POST", "/api/admin/sign-out")) {
            return signOut(request.adminToken());
        }

        requireAdmin(request);
        if (request.is("GET", "/api/admin/players")) {
            return showPlayers();
        } else if (request.is("POST", "/api/admin/password")) {
            return changePassword(request.body());
        } else if (request.is("DELETE", "/api/admin/games/{id}")) {
            return deleteGame(request.pathPart(3));
        } else if (request.is("DELETE", "/api/admin/players")) {
            return deletePlayer(Request.playerName(request.parameter("name")));
        }
        throw new RequestProblem(404, "NOT_FOUND");
    }

    private void requireAdmin(Request request) {
        if (!sessions.isOpen(request.adminToken())) {
            throw new RequestProblem(401, "SIGN_IN_NEEDED");
        }
    }

    // ---- Use case 3: see all history

    private Reply signIn(String typed) {
        if (!password.matches(typed)) {
            throw new RequestProblem(401, "WRONG_PASSWORD");
        }
        return signedIn();
    }

    private Reply showPlayers() {
        return new Reply(200, new Replies.PlayersView(
                history.players().stream().map(PlayerName::text).toList()));
    }

    private Reply changePassword(JsonNode body) {
        PasswordChange change = password.change(
                Request.text(body, "current"), Request.text(body, "replacement"));
        if (change != PasswordChange.CHANGED) {
            throw RequestProblem.badRequest(change.name());
        }
        // Whoever signed in with the old password has to sign in again.
        sessions.closeAll();
        return signedIn();
    }

    private Reply signedIn() {
        return new Reply(200, new Replies.Done(true), adminCookie(sessions.open()));
    }

    private Reply signOut(String token) {
        sessions.close(token);
        return new Reply(200, new Replies.Done(true), adminCookie("") + "; Max-Age=0");
    }

    /** The page's own JavaScript cannot read an HttpOnly cookie, and other sites cannot use it. */
    private static String adminCookie(String token) {
        return Request.ADMIN_COOKIE + "=" + token + "; Path=/api/admin; HttpOnly; SameSite=Strict";
    }

    // ---- Use case 4: delete saved games

    /** If the game is already gone, the admin has what they wanted, so this is not an error. */
    private Reply deleteGame(String id) {
        history.deleteGame(id);
        return new Reply(200, new Replies.Done(true));
    }

    private Reply deletePlayer(PlayerName player) {
        history.deleteGamesOf(player);
        return new Reply(200, new Replies.Done(true));
    }
}
