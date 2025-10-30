# Project Beacon

This is a web application for a digital donation and disbursement platform for Jamaica.

## Prerequisites

- Docker installed
- Google Cloud SDK (`gcloud`) installed and configured
- A Google Cloud project with the Cloud Run and Cloud Build APIs enabled
- A MongoDB database
- All necessary API keys and credentials for Stripe, Twilio, Google Cloud Storage, and MassPay

## Environment Variables

Create a `.env.local` file in the root of the project and populate it with the necessary credentials. See `.env.local.example` for the required variables.

## Local Development

1.  Install dependencies:
    ```bash
    npm install
    ```
2.  Run the development server:
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:3000`.

## Deployment to Google Cloud Run

This application is designed to be deployed as a containerized service on Google Cloud Run.

### Building the Docker Image

You can build the Docker image locally or use Google Cloud Build.

**Using Cloud Build:**

The easiest way to build and submit the image to the Google Container Registry (GCR) is to use Cloud Build. Run the following command from the root of the project:

```bash
gcloud builds submit --tag gcr.io/[YOUR_PROJECT_ID]/project-beacon
```

Replace `[YOUR_PROJECT_ID]` with your Google Cloud project ID.

### Deploying to Cloud Run

Once the image is built and available in GCR, you can deploy it to Cloud Run.

```bash
gcloud run deploy project-beacon \
  --image gcr.io/[YOUR_PROJECT_ID]/project-beacon \
  --platform managed \
  --region [YOUR_REGION] \
  --allow-unauthenticated \
  --set-env-vars "MONGODB_URI=your_mongodb_uri,JWT_SECRET=your_jwt_secret,..."
```

-   Replace `[YOUR_PROJECT_ID]` and `[YOUR_REGION]` with your project details.
-   You must set all the required environment variables using the `--set-env-vars` flag, separating them with commas. For sensitive values, it is highly recommended to use Google Secret Manager.

## End-to-End Testing

Before launch, it is critical to perform thorough end-to-end testing of all user flows:

1.  **Beneficiary Application:** Submit a new application through the `/apply` page.
2.  **Admin Approval:** Log in to the admin dashboard, review the application, and approve it.
3.  **Donation:** Make a test donation on the public home page.
4.  **Disbursement:** Initiate a mock disbursement to the approved beneficiary.
5.  **Thank You Video:** Use the link sent to the beneficiary to submit a "Thank You" video and approve it in the admin dashboard.

Verify that each step works as expected and that the data is correctly updated in the database.
