from database import get_supabase_admin
import asyncio

# Setup async context if needed, but get_supabase_admin is synchronous usually, 
# but let's check. database.py shows it returns a Client object directly.
# Supabase-py client methods are often synchronous unless using async client.
# Let's assume sync for now based on server.py usage: result = supabase.table(...).execute()

def check_and_cleanup_user(email):
    print(f"Checking for user with email: {email}")
    supabase = get_supabase_admin()
    
    # Check if exists
    result = supabase.table("users").select("*").eq("email", email).execute()
    
    if result.data:
        user = result.data[0]
        print(f"User found: {user['id']} - {user['email']}")
        print("Deleting user...")
        
        # Delete
        delete_result = supabase.table("users").delete().eq("id", user['id']).execute()
        print("Delete result:", delete_result.data)
        print("User deleted successfully. Now you can try signing up again.")
    else:
        print("User not found. The 400 error might be something else.")

if __name__ == "__main__":
    # email from the error log request payload
    email = "afifbinakram1017@gmail.com" 
    check_and_cleanup_user(email)
