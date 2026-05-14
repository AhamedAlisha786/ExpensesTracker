package com.example.LoanApp.exceptiom;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class Globalexceptionhandler {
	// ── Validation errors (@Valid failures) ──────────────────────────
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(
            MethodArgumentNotValidException ex) {
 
        Map<String, String> fieldErrors = new HashMap<>();
        for (FieldError fe : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.put(fe.getField(), fe.getDefaultMessage());
        }
 
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(Map.of(
                    "ok",        false,
                    "timestamp", LocalDateTime.now().toString(),
                    "errors",    fieldErrors
                ));
    }
 
    // ── Duplicate email ───────────────────────────────────────────────
    @ExceptionHandler(Emailalreadyexistsexception.class)
    public ResponseEntity<Map<String, Object>> handleDuplicateEmail(
            Emailalreadyexistsexception ex) {
 
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(Map.of(
                    "ok",    false,
                    "error", ex.getMessage()
                ));
    }
 
    // ── Wrong credentials ─────────────────────────────────────────────
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Map<String, Object>> handleBadCredentials(
            BadCredentialsException ex) {
 
        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of(
                    "ok",    false,
                    "error", "Invalid email or password."
                ));
    }
 
    // ── Catch-all ─────────────────────────────────────────────────────
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneric(Exception ex) {
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "ok",    false,
                    "error", "An unexpected error occurred."
                ));
    }
}
