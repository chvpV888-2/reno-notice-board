import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query; // Gets the ID out of the URL path

  if (typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  // --- 1. UPDATE A NOTICE (PUT) ---
  if (req.method === 'PUT') {
    try {
      const { title, body, category, priority, publishDate } = req.body;

      // Server-side validation
      if (!title || !body || !category || !priority || !publishDate) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const updatedNotice = await prisma.notice.update({
        where: { id },
        data: {
          title,
          body,
          category,
          priority,
          publishDate: new Date(publishDate),
        },
      });

      return res.status(200).json(updatedNotice);
    } catch (error) {
      return res.status(500).json({ error: 'Failed to update notice' });
    }
  }

  // --- 2. DELETE A NOTICE (DELETE) ---
  if (req.method === 'DELETE') {
    try {
      await prisma.notice.delete({
        where: { id },
      });
      return res.status(200).json({ message: 'Notice deleted successfully' });
    } catch (error) {
      return res.status(500).json({ error: 'Failed to delete notice' });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}