const request = require('supertest');
const app = require('../app');

jest.mock('../utils/faceRecognition', () => ({
  extractSingleFaceDescriptor: jest.fn(),
  euclideanDistance: jest.fn(),
  confidenceFromDistance: jest.fn(() => 80),
}));

jest.mock('../config/supabaseClient', () => {
  const single = jest.fn().mockResolvedValue({
    data: { id: 'user-1', full_name: 'Test User', email: 'test@example.com', role: 'student' },
    error: null,
  });
  const select = jest.fn(() => ({ single }));
  const insert = jest.fn(() => ({ select }));
  const from = jest.fn((table) => {
    if (table === 'face_embeddings') {
      return {
        insert: jest.fn().mockResolvedValue({ error: null }),
        select: jest.fn().mockResolvedValue({
          data: [
            {
              user_id: 'user-1',
              embedding: [0.1, 0.2],
              users: { id: 'user-1', full_name: 'Test User', email: 'test@example.com' },
            },
          ],
          error: null,
        }),
      };
    }

    if (table === 'verification_logs') {
      return { insert: jest.fn().mockResolvedValue({ error: null }) };
    }

    return { insert };
  });

  return {
    from,
    storage: {
      from: jest.fn(() => ({
        upload: jest.fn().mockResolvedValue({ error: null }),
      })),
    },
  };
});

const {
  extractSingleFaceDescriptor,
  euclideanDistance,
} = require('../utils/faceRecognition');

describe('auth routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    extractSingleFaceDescriptor.mockResolvedValue([0.1, 0.2]);
    euclideanDistance.mockReturnValue(0.1);
  });

  test('POST /api/auth/register registers a user with a face image', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .field('full_name', 'Test User')
      .field('email', 'test@example.com')
      .field('role', 'student')
      .attach('face_image', Buffer.from('fake-image'), {
        filename: 'face.jpg',
        contentType: 'image/jpeg',
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user_id).toBe('user-1');
  });

  test('POST /api/auth/verify returns a match below threshold', async () => {
    const response = await request(app)
      .post('/api/auth/verify')
      .attach('face_image', Buffer.from('fake-image'), {
        filename: 'face.jpg',
        contentType: 'image/jpeg',
      });

    expect(response.status).toBe(200);
    expect(response.body.data.matched).toBe(true);
    expect(response.body.data.user.full_name).toBe('Test User');
  });
});
