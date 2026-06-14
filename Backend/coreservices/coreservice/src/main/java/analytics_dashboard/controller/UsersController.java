package analytics_dashboard.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import analytics_dashboard.models.Users;
import analytics_dashboard.services.UsersService;

@RestController
@RequestMapping("/auth")

@CrossOrigin("*")

public class UsersController {

    @Autowired
    UsersService US;


    // ==========================================
    // SIGNUP API
    // ==========================================

    @PostMapping("/signup")

    public Object signup(
            @RequestBody Users U
    ) {

        return US.signup(U);
    }
    // ==========================================
    // SIGNIN API
    // ==========================================

    @PostMapping("/signin")

    public Object signin(
            @RequestBody Map<String, Object> data
    ) {

        return US.signin(data);
    }


    // ==========================================
    // USER INFO API
    // ==========================================

    @GetMapping("/uinfo")

    public Object uinfo(
            @RequestHeader("Token") String token
    ) {

        return US.uinfo(token);
    }


    // ==========================================
    // PROFILE API
    // ==========================================

    @GetMapping("/profile")

    public Object profile(
            @RequestHeader("Token") String token
    ) {

        return US.getProfile(token);
    }


    // ==========================================
    // GET ALL USERS
    // ==========================================

    @GetMapping("/getallusers/{PAGE}/{SIZE}")

    public Object getAllUsers(

            @PathVariable("PAGE") int page,

            @PathVariable("SIZE") int size,

            @RequestHeader("Token") String token

    ) {

        return US.getAllUsers(
                page,
                size,
                token
        );
    }

    @PostMapping("/saveuser")
	 public Object saveUser(@RequestBody Users U,@RequestHeader String Token)
	 {
		 return US.saveUser(U, Token);
	 }
    
    @DeleteMapping("/deleteuser/{ID}")
    public Object deleteUser(@PathVariable("ID") Long id, @RequestHeader("Token")String token) {
    	return US.deleteuser(id,token);
    }
    
    @GetMapping("/getuser/{ID}")
	  public Object getUser(@PathVariable("ID") Long id, @RequestHeader("Token") String token)
	  {
	    return US.getUserById(id, token);
	  }

    @PutMapping("/updateuser/{ID}")
    public Object updateUser(
            @PathVariable("ID") Long id,
            @RequestBody Users U,
            @RequestHeader("Token") String token
    ) {
        return US.updateUser(id, U, token);
    }
    
    
    
    
    

//    // ==========================================
//    // ADMIN DASHBOARD
//    // ==========================================
//
//    @GetMapping("/admin")
//
//    public Object adminDashboard(
//            @RequestHeader("Token") String token
//    ) {
//
//        return US.adminDashboard(token);
//    }
//
//
//    // ==========================================
//    // MANAGER DASHBOARD
//    // ==========================================
//
//    @GetMapping("/manager")
//
//    public Object managerDashboard(
//            @RequestHeader("Token") String token
//    ) {
//
//        return US.managerDashboard(token);
//    }
//
//
//    // ==========================================
//    // USER DASHBOARD
//    // ==========================================
//
//    @GetMapping("/user")
//
//    public Object userDashboard(
//            @RequestHeader("Token") String token
//    ) {
//
//        return US.userDashboard(token);
//    }

    @GetMapping("/searchuser/{KEY}")
	 public Object searchUser(@PathVariable("KEY") String key, @RequestHeader("Token") String token) {
		 return US.searchUser(key, token);
	 }
}

