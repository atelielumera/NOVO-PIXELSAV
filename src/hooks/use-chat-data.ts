import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Product {
  id: string;
  name: string;
  price: number;
  original_price?: number | null;
  description?: string | null;
  image_url?: string | null;
  category?: string | null;
  active?: boolean;
}

interface SendMessageParams {
  chatId: string;
  content: string;
  productId?: string;
  messageType?: string;
  attachmentUrl?: string;
  attachmentName?: string;
}

export const useProducts = () => {
  return useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('active', true)
        .order('name');
      if (error) throw error;
      return data as Product[];
    },
  });
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (params: SendMessageParams) => {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          chat_id: params.chatId,
          content: params.content,
          sender: 'agent',
          message_type: params.messageType ?? 'text',
          attachment_url: params.attachmentUrl,
          attachment_name: params.attachmentName,
          product_id: params.productId,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, params) => {
      queryClient.invalidateQueries({ queryKey: ['messages', params.chatId] });
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });
  return mutation.mutateAsync;
};
