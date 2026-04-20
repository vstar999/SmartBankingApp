package com.smartledger.service;

import com.smartledger.api.AuthResponse;
import com.smartledger.api.LoginRequest;
import com.smartledger.api.RegisterRequest;
import com.smartledger.domain.User;
import com.smartledger.exception.BadRequestException;
import com.smartledger.exception.UnauthorizedException;
import com.smartledger.repository.UserRepository;
import com.smartledger.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final SessionRegistry sessionRegistry;

    public AuthServiceImpl(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            SessionRegistry sessionRegistry
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.sessionRegistry = sessionRegistry;
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new BadRequestException("Username already exists");
        }
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setCreatedAt(LocalDateTime.now());
        User savedUser = userRepository.save(user);

        org.springframework.security.core.userdetails.User principal = new org.springframework.security.core.userdetails.User(
                savedUser.getUsername(),
                savedUser.getPassword(),
                java.util.Collections.emptyList()
        );
        String token = jwtService.generateToken(principal);
        sessionRegistry.register(token, savedUser.getId());

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setUserId(savedUser.getId());
        response.setUsername(savedUser.getUsername());
        return response;
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid credentials");
        }

        org.springframework.security.core.userdetails.User principal = new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPassword(),
                java.util.Collections.emptyList()
        );
        String token = jwtService.generateToken(principal);
        sessionRegistry.register(token, user.getId());

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setUserId(user.getId());
        response.setUsername(user.getUsername());
        return response;
    }

    @Override
    public void logout(String token) {
        sessionRegistry.invalidate(token);
    }
}
