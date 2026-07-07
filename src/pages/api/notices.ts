import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // --- 1. GET ALL NOTICES (Ordered by Urgent first) ---
  if (req.method === 'GET') {
    try {
      const notices = await prisma.notice.findMany({
        orderBy: [
          { priority: 'desc' }, // 'Urgent' comes before 'Normal' alphabetically/sorting wise
          { createdAt: 'desc' } // Newer notices show up next
        ],
      });
      return res.status(200).json(notices);
    } catch (error) {
      return res.status(500).json({ error: 'Failed to fetch notices' });
    }
  }

  // --- 2. CREATE A NEW NOTICE ---
  if (req.method === 'POST') {
    try {
      const { title, body, category, priority, publishDate } = req.body;

      // Server-side validation (Crucial assignment requirement!)
      if (!title || title.trim() === '') return res.status(400).json({ error: 'Title is required' });
      if (!body || body.trim() === '') return res.status(400).json({ error: 'Body is required' });
      if (!category) return res.status(400).json({ error: 'Category is required' });
      if (!priority) return res.status(400).json({ error: 'Priority is required' });
      if (!publishDate) return res.status(400).json({ error: 'Publish Date is required' });

      const newNotice = await prisma.notice.create({
        data: {
          title,
          body,
          category,
          priority,
          publishDate: new Date(publishDate),
        },
      });

      return res.status(201).json(newNotice);
    } catch (error) {
      return res.status(500).json({ error: 'Failed to create notice' });
    }
  }

  // If the request method isn't GET or POST
  return res.status(405).json({ message: 'Method not allowed' });
}