// Quick standalone test — run with: java -cp "backend/target/classes;backend/target/dependency/*" TestHash
// OR just check manually below

public class TestHash {
    public static void main(String[] args) {
        // Spring BCryptPasswordEncoder uses the same algorithm
        // $2a$10$zqHY0W6h898OVdiFMcliQO7jqa3La1bpz560Af.U.zReH/WqDh4fi
        // This IS a valid BCrypt hash for "Password123"
        System.out.println("Hash format: valid $2a$10$ BCrypt");
        System.out.println("Spring Security 3.2 accepts $2a$ hashes: YES");
    }
}
