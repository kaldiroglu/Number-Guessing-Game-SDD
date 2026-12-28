package dev.kaldiroglu.numbergame;

import dev.kaldiroglu.numbergame.admin.AdminPassword;
import java.util.function.Consumer;
import java.util.function.UnaryOperator;

/** Asks the host for the admin password when it is needed. */
final class PasswordPrompt {

    private final UnaryOperator<String> ask;
    private final Consumer<String> show;

    /**
     * @param ask shows a question and returns what the host typed, or null if there is no more input
     * @param show shows a message to the host
     */
    PasswordPrompt(UnaryOperator<String> ask, Consumer<String> show) {
        this.ask = ask;
        this.show = show;
    }

    /** Asks at the first start and when the host wants to replace a forgotten password. */
    void ensurePasswordIsSet(AdminPassword password, boolean reset) {
        if (password.isDamaged() && !reset) {
            throw new IllegalStateException("The saved admin password cannot be read. "
                    + "Start the program with --reset-admin-password to choose a new one.");
        }
        if (password.isSet() && !reset) {
            return;
        }
        show.accept("Choose the admin password: at least " + AdminPassword.MIN_LENGTH
                + " characters, and not used anywhere else.");
        while (true) {
            String first = read("Admin password: ");
            if (!AdminPassword.isLongEnough(first)) {
                show.accept("It needs at least " + AdminPassword.MIN_LENGTH + " characters.");
            } else if (!first.equals(read("The same password again: "))) {
                show.accept("The two entries are different. Please start again.");
            } else {
                password.set(first);
                show.accept("The admin password is saved.");
                return;
            }
        }
    }

    private String read(String question) {
        String typed = ask.apply(question);
        if (typed == null) {
            throw new IllegalStateException("The game needs an admin password before it can start.");
        }
        return typed;
    }
}
