import os
import hashlib
import time

def generate_sha256_name(instance, filename):
    """
    Renames the file to a SHA256 hash of (filename + timestamp).
    This ensures the filename is unique, secure, and always a standard length.
    """
    # 1. Extract the file extension (e.g., .png, .jpg)
    ext = filename.split('.')[-1]
    
    # 2. Create a unique string based on the original name and current time
    # Adding time ensures that if you upload the same image twice, 
    # they get different filenames (avoiding cache issues).
    unique_string = f"{filename}{time.time()}"
    
    # 3. Generate the SHA256 hash
    filename_hash = hashlib.sha256(unique_string.encode('utf-8')).hexdigest()
    
    # 4. Return the new path: site_assets/<hash>.<ext>
    return os.path.join('site_assets/', f"{filename_hash}.{ext}")