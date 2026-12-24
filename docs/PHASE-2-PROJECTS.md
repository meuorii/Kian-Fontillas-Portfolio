# Project management setup

## MongoDB Atlas

Create a database user with read/write access restricted to `kian_portfolio`. Configure the Atlas network access list for your development IP and the deployment environment's outgoing addresses. Obtain the driver connection string and set `MONGODB_URI` and `MONGODB_DB_NAME` in the server environment. Never use a public variable for the connection string.

MongoDB creates the database and collection on the first write. The explicit index initialization below can create the collection earlier. No sample projects are inserted.

## Cloudinary

Create or use a Cloudinary account. Copy the Cloud Name, API Key and API Secret from the account dashboard into `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`. Keep the secret on the server. Restart Next.js after changing the cloud name so the image allowlist is updated.

## Local admin

Use Node.js 22.24 or newer for the installed MongoDB driver.

Set `ENABLE_LOCAL_PROJECT_ADMIN=true` in `.env.local`. Keep secrets in this ignored file. Existing `.env` values are also loaded by Next.js, with `.env.local` taking precedence in development.

Run `npm run db:indexes` explicitly once before saving projects. The command creates unique slug and creation-request indexes and indexes for publication order and updated dates. It never inserts projects or removes data. Resolve any existing duplicate slugs before retrying.

Start the development server bound to loopback with `npm run dev -- --hostname 127.0.0.1`. Open `/admin/projects` directly, select New project, upload a cover and optional screenshots, then save a draft or publish. Admin links do not appear in public navigation.

Admin routes require development mode, the explicit flag and a loopback host. Mutation requests also require a same-origin browser request. Keep the development server bound to loopback. Host headers alone cannot establish a remote caller's physical location. Production editing is disabled even if the flag is set. Deployed editing requires a separately approved owner protection mechanism.

## Images and cleanup

JPEG, PNG and WebP images up to 5 MB each are staged under `kian-portfolio/projects`. There is no application-level screenshot-count limit. Cloudinary account limits still apply. Public image alt text is generated from the project title, screenshot order, and optional screenshot captions. Existing stored alt text is retained when available. The server issues asset IDs and records Cloudinary metadata. Saves claim staged images, and existing images can only be retained by their owning project. Replacements and removals clean up after the database change succeeds. Failed deletions retain their IDs for retry.

Use Cleanup unused images on the management page to retry pending deletions and remove unreferenced attached assets or staged/reserved uploads older than 24 hours. Cleanup checks project references before deleting Cloudinary assets. Run it after abandoned editing sessions or a cleanup warning.

## Troubleshooting

- Authentication failed — check the database user's credentials and connection string encoding.
- Network access denied — check the Atlas IP access list for the current environment.
- Wrong database — verify `MONGODB_DB_NAME` and initialize indexes in that database.
- Missing configuration — check the relevant server environment variables and restart Next.js.
- Cloudinary credentials rejected — verify the cloud name, API key and secret.
- Upload rejected — choose a JPEG, PNG or WebP under 5 MB.
- Duplicate slug — choose a different slug. Published URL changes require explicit confirmation.
- Admin disabled — verify development mode, the local flag and a loopback address.

