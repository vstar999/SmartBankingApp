package com.smartledger.service;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class UkBranchDirectory {

    private final List<UkBranch> branches = List.of(
            new UkBranch("London Canary Wharf", "London", "20-45-11"),
            new UkBranch("Manchester Spinningfields", "Manchester", "20-61-09"),
            new UkBranch("Birmingham Snow Hill", "Birmingham", "20-74-22"),
            new UkBranch("Leeds Financial District", "Leeds", "20-82-31"),
            new UkBranch("Edinburgh City Centre", "Edinburgh", "20-93-07")
    );

    public UkBranch resolveForAccount(Long accountId) {
        int index = Math.floorMod(accountId.intValue(), branches.size());
        return branches.get(index);
    }

    public static class UkBranch {
        private final String branchName;
        private final String city;
        private final String sortCode;

        public UkBranch(String branchName, String city, String sortCode) {
            this.branchName = branchName;
            this.city = city;
            this.sortCode = sortCode;
        }

        public String getBranchName() {
            return branchName;
        }

        public String getCity() {
            return city;
        }

        public String getSortCode() {
            return sortCode;
        }
    }
}
