import apiClient from './apiClient';

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  subject: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
  sender?: {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
  };
  receiver?: {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
  };
}

export interface MessagesResponse {
  success: boolean;
  data: Message[];
}

export interface MessageResponse {
  success: boolean;
  data: Message;
}

export interface CreateMessageData {
  receiverId: string;
  subject: string;
  content: string;
}

class MessagesService {
  /**
   * Get messages for the authenticated user
   */
  async getMessages(): Promise<Message[]> {
    const response = await apiClient.get<MessagesResponse>('/messages');
    return response.data.data;
  }

  /**
   * Get message by ID
   */
  async getMessageById(id: string): Promise<Message> {
    const response = await apiClient.get<MessageResponse>(`/messages/${id}`);
    return response.data.data;
  }

  /**
   * Send a new message
   */
  async sendMessage(data: CreateMessageData): Promise<Message> {
    const response = await apiClient.post<MessageResponse>('/messages', data);
    return response.data.data;
  }

  /**
   * Mark message as read
   */
  async markAsRead(id: string): Promise<void> {
    await apiClient.patch(`/messages/${id}/read`);
  }

  /**
   * Get unread message count
   */
  async getUnreadCount(): Promise<number> {
    const response = await apiClient.get<{ success: boolean; data: { count: number } }>('/messages/unread-count');
    return response.data.data.count;
  }
}

export const messagesService = new MessagesService();
export default messagesService;