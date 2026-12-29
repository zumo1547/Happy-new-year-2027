# Privacy notes

This project does not require an account to create or open a greeting. A share URL is a bearer link: anyone who has it can open the greeting after its scheduled time. Do not put private links in public posts.

## Data stored

- Recipient name, sender name, greeting text, and original image bytes. Text and image bytes are encrypted by the application before they are stored.
- Scheduled open time, reveal style, and an opaque random image object path.
- The chosen interface language, stored inside the encrypted greeting payload.
- A SHA-256 digest of each share token. The token itself is only in the share URL.
- A keyed, rotating hourly digest of the request address for creation rate limiting. Raw address values are not written to the rate-limit table by the application.

The Supabase table has row-level security enabled and the image bucket is private. The server returns no greeting text or image before the scheduled time. Once unlocked, the link remains usable and image requests are checked against the unlock time again.

## Limits and retention

There is no recipient or creator account and no link revocation or automatic expiry/deletion. A person who has the share link can view the greeting after unlock. The password-protected `/admin` dashboard shows aggregate card counts, reveal styles, scheduled status, daily creation totals, and recent timestamps. It does not return greeting names, message text, or image paths to the dashboard. Operators with access to the deployment secret and Supabase service-role key can still access or decrypt stored content. This is application-side encryption at rest, not end-to-end encryption from the service operator.

To remove a greeting, an operator must remove its row from `public.greetings` and its corresponding object from the private `greeting-photos` bucket. Keep `MESSAGE_ENCRYPTION_KEY` private and backed up; if it is lost, stored greetings cannot be decrypted.
