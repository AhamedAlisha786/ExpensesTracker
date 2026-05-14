package com.example.LoanApp.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.LoanApp.dto.Reportdto;
import com.example.LoanApp.entity.User;
import com.example.LoanApp.repository.UserRepository;
import com.example.LoanApp.service.Reportservice;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;


@RestController
@RequestMapping("/api/reports")
public class Reportcontroller {
	
	private Reportservice reportService;
    private UserRepository userRepo;
    
    public Reportcontroller(Reportservice reportService, UserRepository userRepo) {
		this.reportService = reportService;
		this.userRepo = userRepo;
	}
 
    private Long resolveUserId(UserDetails principal) {
        User user = userRepo.findByEmail(principal.getUsername());
//                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }
 
    // ─────────────────────────────────────────────────────────────────────────
    // GET /api/reports/summary?from=2024-01-01&to=2024-03-31
    //
    // Response JSON:
    // {
    //   "from": "2024-01-01",
    //   "to": "2024-03-31",
    //   "summary": {
    //     "totalExpenses": 15400.00,
    //     "transactionCount": 34,
    //     "categoryTotals": { "Food": 4200.0, "Transport": 1800.0, ... }
    //   },
    //   "transactions": [
    //     { "id": 1, "date": "2024-01-05", "description": "Lunch",
    //       "category": "Food", "amount": 250.0, "tags": "work" },
    //     ...
    //   ]
    // }
    // ─────────────────────────────────────────────────────────────────────────
    @GetMapping("/summary")
    public ResponseEntity<Reportdto.ReportPayload> getSummary(
            @AuthenticationPrincipal UserDetails principal,
            @RequestParam String from,
            @RequestParam String to) {

        Long userId = resolveUserId(principal);
        return ResponseEntity.ok(reportService.buildReport(userId, from, to));
    }
 
    // ─────────────────────────────────────────────────────────────────────────
    // GET /api/reports/export/csv?from=2024-01-01&to=2024-03-31
    //
    // Downloads:  report_2024-01-01_to_2024-03-31.csv
    // Columns:    Date, Description, Category, Amount, Tags
    // Rows:       only expenses (type = 'expense') in the date range
    // ─────────────────────────────────────────────────────────────────────────
    @GetMapping("/export/csv")
    public ResponseEntity<byte[]> exportCsv(
            @AuthenticationPrincipal UserDetails principal,
            @RequestParam String from,
            @RequestParam String to) throws Exception {
 
        Long userId = resolveUserId(principal);
        byte[] csv = reportService.exportCsv(userId, from, to);
 
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"report_" + from + "_to_" + to + ".csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }

}
