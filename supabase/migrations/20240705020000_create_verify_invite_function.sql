-- Create a function to verify invite codes safely
CREATE OR REPLACE FUNCTION verify_invite_code(code_to_check TEXT)
RETURNS BOOLEAN
SECURITY DEFINER
AS $$
DECLARE
    code_exists BOOLEAN;
BEGIN
    -- Check if the invite code exists and is not used
    SELECT EXISTS (
        SELECT 1
        FROM public.waitlist
        WHERE invite_code = code_to_check
        AND invite_used = false
    ) INTO code_exists;
    
    RETURN code_exists;
END;
$$ LANGUAGE plpgsql; 