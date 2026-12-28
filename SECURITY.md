# Security policy

## Reporting a vulnerability

Please do not post working exploits, private message links, uploaded photos, or credentials in a public issue. Contact the repository owner privately through GitHub so the issue can be reviewed before disclosure.

## Security design

- Supabase service-role credentials and encryption keys are server-only environment variables.
- Greeting text and image bytes are encrypted with AES-256-GCM before storage. The database stores only ciphertext, unlock time, reveal mode, and an opaque storage path; image data is decrypted only after unlock.
- Share tokens contain 256 bits of randomness. The database stores a SHA-256 digest, not the usable link token.
- RLS is enabled with no public table policies. The Storage bucket is private with no public read policy.
- The read endpoints check the unlock timestamp on the server before returning decrypted text or image bytes.
- The creation endpoint bounds names, message length, image type and image size, and applies a persistent per-address creation limit.
- API responses that contain private data are marked `Cache-Control: no-store`.

## Operational requirements

Rotate any credential that has been pasted into chat, an issue, or a commit. Keep the encryption key backed up securely: losing it makes existing greeting text unrecoverable. Set Vercel environment variables separately for each deployment environment. Review Supabase logs and configure platform-level abuse protection before opening the service to high traffic.
