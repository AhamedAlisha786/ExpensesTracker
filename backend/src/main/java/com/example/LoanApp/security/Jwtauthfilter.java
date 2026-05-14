package com.example.LoanApp.security;

//import org.hibernate.validator.internal.util.logging.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
//import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.example.LoanApp.service.CustomuserDetails;

//import io.jsonwebtoken.io.IOException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

@Component
public class Jwtauthfilter extends OncePerRequestFilter {
//	private static final Logger log = LoggerFactory.getLogger(Jwtauthfilter.class);
	 
    private final JwtUtils  jwtUtils;
    private final CustomuserDetails userDetailsService;
    public Jwtauthfilter(JwtUtils jwtUtils, CustomuserDetails userDetailsService) {
		this.jwtUtils = jwtUtils;
		this.userDetailsService = userDetailsService;
	}
 
    protected void doFilterInternal(HttpServletRequest  request,
                                    HttpServletResponse response,
                                    FilterChain         chain)
            throws ServletException, IOException {
 
        String token = extractToken(request);
        System.out.println(">>> TOKEN: " + token);  // null means header missing
 
        if (token != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                String email = jwtUtils.extractEmail(token);
                UserDetails userDetails = userDetailsService.loadUserByUsername(email);
 
                if (jwtUtils.isTokenValid(token, userDetails)) {
                    var authToken = new UsernamePasswordAuthenticationToken(
                            userDetails, null, userDetails.getAuthorities());
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                    System.out.println("JWT authentication successful for user: " + email);
                }
            } catch (Exception e) {
//                log.warn("JWT authentication failed: {}", e.getMessage());
            	System.out.println("JWT authentication failed: " + e.getMessage());
            }
        }
 
        chain.doFilter(request, response);
    }
 
    // Extracts the Bearer token from the Authorization header
    private String extractToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            return header.substring(7);
        }       
        return null;
    }
}
