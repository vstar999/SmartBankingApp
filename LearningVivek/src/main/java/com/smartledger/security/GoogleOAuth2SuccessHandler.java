package com.smartledger.security;

import com.smartledger.domain.User;
import com.smartledger.repository.UserRepository;
import com.smartledger.service.SessionRegistry;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.UUID;

@Component
public class GoogleOAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final SessionRegistry sessionRegistry;
    private final String frontendUrl;

    public GoogleOAuth2SuccessHandler(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            SessionRegistry sessionRegistry,
            @Value("${app.frontend.url}") String frontendUrl
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.sessionRegistry = sessionRegistry;
        this.frontendUrl = frontendUrl;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException, ServletException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = String.valueOf(oAuth2User.getAttributes().getOrDefault("email", ""));
        String name = String.valueOf(oAuth2User.getAttributes().getOrDefault("name", email));
        if (email.isBlank()) {
            response.sendRedirect(frontendUrl + "/login?error=google_email_missing");
            return;
        }

        User user = userRepository.findByUsername(email).orElseGet(() -> {
            User newUser = new User();
            newUser.setUsername(email);
            newUser.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
            newUser.setFullName(name);
            newUser.setCreatedAt(LocalDateTime.now());
            return userRepository.save(newUser);
        });

        UserDetails principal = new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPassword(),
                Collections.emptyList()
        );
        String token = jwtService.generateToken(principal);
        sessionRegistry.register(token, user.getId());

        String redirectUrl = frontendUrl
                + "/oauth-success?token=" + UriUtils.encode(token, StandardCharsets.UTF_8)
                + "&userId=" + user.getId()
                + "&username=" + UriUtils.encode(user.getUsername(), StandardCharsets.UTF_8);
        response.sendRedirect(redirectUrl);
    }
}
