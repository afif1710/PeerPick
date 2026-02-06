import sys
print("Starting debug script...", flush=True)

try:
    from database import get_supabase_admin
    print("Imported get_supabase_admin", flush=True)
except Exception as e:
    print(f"Failed to import: {e}", flush=True)
    sys.exit(1)

def check_and_cleanup_user(email):
    print(f"Checking for user with email: {email}", flush=True)
    try:
        supabase = get_supabase_admin()
        print("Got supabase client", flush=True)
        
        # Check if exists
        result = supabase.table("users").select("*").eq("email", email).execute()
        print(f"Query executed. Data: {len(result.data)} records", flush=True)
        
        if result.data:
            user = result.data[0]
            print(f"User found: {user['id']} - {user['email']}", flush=True)
            print("Deleting user...", flush=True)
            
            # Delete
            delete_result = supabase.table("users").delete().eq("id", user['id']).execute()
            print(f"Delete result data: {delete_result.data}", flush=True)
            print("User deleted successfully.", flush=True)
        else:
            print("User not found.", flush=True)
            
    except Exception as e:
        print(f"Error during execution: {e}", flush=True)

if __name__ == "__main__":
    email = "afifbinakram1017@gmail.com" 
    check_and_cleanup_user(email)
