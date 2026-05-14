package com.example.LoanApp.service;

import java.util.Collections;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.example.LoanApp.entity.User;
import com.example.LoanApp.repository.UserRepository;

@Service
public class CustomuserDetails implements UserDetailsService {
    private final UserRepository userRepository;
    
    public CustomuserDetails(UserRepository userRepository) {
		this.userRepository = userRepository;
	}
    
    /**
     * Spring Security calls this with the "username" — in our app that's the email.
     */
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email);
//                .orElseThrow(() ->
//                        new UsernameNotFoundException("No user found with email: " + email));
 
        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPassword(),
                Collections.emptyList()   // roles / authorities — extend later if needed
        );
    }

}
