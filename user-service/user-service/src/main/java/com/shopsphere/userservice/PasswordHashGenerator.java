
package com.shopsphere.userservice;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordHashGenerator {

    public static void main(String[] args) {

        BCryptPasswordEncoder encoder =
                new BCryptPasswordEncoder();

        // Generate a new hash
        String hash = encoder.encode("12345");

        System.out.println("NEW HASH: " + hash);

        // Check generated password
        System.out.println(
                "GENERATED MATCH: " +
                        encoder.matches("12345", hash)
        );

        // Hash saved in MySQL database
        String storedHash =
                "$2a$10$yFSlMtCu4hyCRj96KfUdt.eB8D3wasx1W8shTP6b74Rl5aiClGBYO";

        // Check database password
        System.out.println(
                "DATABASE MATCH: " +
                        encoder.matches("12345", storedHash)
        );
    }
}
