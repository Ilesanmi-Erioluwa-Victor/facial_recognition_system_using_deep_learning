# Design and Implementation of a Facial Recognition System Using Deep Learning

## Project Overview

This project implements a biometric identity system that registers and verifies users through facial recognition. The system uses a deep learning pipeline to detect a face, extract a numerical face descriptor, compare that descriptor with stored embeddings, and return an identity match when the distance is below a documented threshold.

## Recognition Pipeline

```text
Face Detection -> Feature Extraction (CNN embeddings) -> Identity Matching
```

- **Face Detection:** SSD Mobilenet locates faces in the submitted image.
- **Feature Extraction:** Face landmarks and FaceNet-style recognition layers produce a 128-dimensional embedding for each valid face.
- **Identity Matching:** The submitted embedding is compared with stored embeddings using Euclidean distance. Lower distance means higher similarity.

## Tech Stack Breakdown

| Layer | Technology | Purpose |
| --- | --- | --- |
| Frontend | React.js, Tailwind CSS, Vite | Responsive web interface for registration, verification, and administration |
| Backend/API | Node.js, Express | REST API, upload handling, model inference orchestration |
| Database | Supabase Postgres | Stores users, face embeddings, and verification logs |
| Storage | Supabase Storage | Stores registered face reference images in a private bucket |
| Deep Learning | face-api.js, TensorFlow.js, node-canvas | Pretrained SSD Mobilenet, landmark, and recognition models |
| Deployment | Render | Hosts frontend static site and backend web service |

## Monorepo Folder Structure

```text
facial_recognition_system_using_deep_learning/
├── client/                  # React + Tailwind + Vite frontend
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layout/
│   │   └── pages/
├── server/                  # Node.js + Express backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/             # face-api.js model weights
│   ├── routes/
│   ├── scripts/
│   └── utils/
├── supabase/                # Database schema and setup guide
├── docs/                    # Academic and user documentation
├── render.yaml
└── README.md
```

## High-Level Data Flow

| Step | Flow |
| --- | --- |
| 1 | User opens the React application |
| 2 | Webcam Capture collects a face image |
| 3 | Backend receives the uploaded image |
| 4 | Face Detection locates exactly one face |
| 5 | Embedding Extraction generates a 128D descriptor |
| 6 | Supabase Query retrieves stored descriptors |
| 7 | Similarity Match compares distances against the threshold |
| 8 | Result returns matched user details or no-match status |

```text
User -> Webcam Capture -> Face Detection -> Embedding Extraction
     -> Supabase Query -> Similarity Match -> Result
```
