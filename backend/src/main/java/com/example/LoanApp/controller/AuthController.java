package com.example.LoanApp.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.LoanApp.dto.AuthResponse;
import com.example.LoanApp.dto.LoginRequest;
import com.example.LoanApp.dto.RegisterRequest;
import com.example.LoanApp.service.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
	private final AuthService authService;
	public AuthController(AuthService authService) {
		this.authService = authService;
	}
	 
    /**
     * POST /api/auth/register
     *
     * Body:  { "name": "Jane Doe", "email": "jane@example.com", "password": "secret" }
     * Returns: 201 + { token, name, email, userId }
     *
     * Frontend: Register.jsx  → calls register(name, email, password)
     */
    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(
            @Valid @RequestBody RegisterRequest req) {
 
        AuthResponse authRes = authService.register(req);
 
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(Map.of(
                    "ok",     true,
                    "token",  authRes.getToken(),
                    "name",   authRes.getName(),
                    "email",  authRes.getEmail(),
                    "userId", authRes.getUserId()
                ));
    }
 
    /**
     * POST /api/auth/login
     *
     * Body:  { "email": "jane@example.com", "password": "secret" }
     * Returns: 200 + { token, name, email, userId }
     *
     * Frontend: Login.jsx → calls login(email, password)
     */
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @Valid @RequestBody LoginRequest req) {
 
        AuthResponse authRes = authService.login(req);
 
        return ResponseEntity.ok(Map.of(
            "ok",     true,
            "token",  authRes.getToken(),
            "name",   authRes.getName(),
            "email",  authRes.getEmail(),
            "userId", authRes.getUserId()
        ));
    }
}
