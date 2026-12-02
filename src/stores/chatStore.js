import { defineStore } from 'pinia';
import api from '../services/api';
import { useAuthStore } from './auth';

export const useChatStore = defineStore('chat', {
  state: () => ({
    conversations: [],
    currentMessages: [],
    messagesCache: {},
    searchResults: [],
    conversationSearchResults: [],
    isSearchingMessages: false,
    activeConversationId: null,
    isLoading: false,
    isSearching: false,
    isLoadingMessages: false,
    subscribedChannels: [],
    isSelectionMode: false,
    selectedMessageIds: [],
    typingUsers: {},
    stickerPacks: [],
    isLoadingStickers: false,
  }),

  getters: {
    validSequenceMessageIds(state) {
      if (state.selectedMessageIds.length === 0) return null; // null means all are valid
      
      const firstSelectedId = String(state.selectedMessageIds[0]);
      const firstIdx = state.currentMessages.findIndex(m => String(m._id || m.id) === firstSelectedId);
      if (firstIdx === -1) return [];

      const validIds = [];
      validIds.push(firstSelectedId);

      // Scan backwards
      for (let i = firstIdx - 1; i >= 0; i--) {
        const curr = state.currentMessages[i];
        const next = state.currentMessages[i + 1];
        if (String(curr.sender_id) !== String(next.sender_id) || (new Date(next.created_at).getTime() - new Date(curr.created_at).getTime() > 300000)) {
          break; // sequence broken
        }
        validIds.push(String(curr._id || curr.id));
      }

      // Scan forwards
      for (let i = firstIdx + 1; i < state.currentMessages.length; i++) {
        const curr = state.currentMessages[i];
        const prev = state.currentMessages[i - 1];
        if (String(curr.sender_id) !== String(prev.sender_id) || (new Date(curr.created_at).getTime() - new Date(prev.created_at).getTime() > 300000)) {
          break; // sequence broken
        }
        validIds.push(String(curr._id || curr.id));
      }

      return validIds;
    }
  },

  actions: {
    listenForMessages(conversationId) {
      if (window.Echo && !this.subscribedChannels.includes(conversationId)) {
        this.subscribedChannels.push(conversationId);
        window.Echo.private(`chat.${conversationId}`)
          .listen('MessageSent', (e) => {
            const newMessage = e.message || e;

            // 1. Thêm vào cache nếu có (tự động cập nhật currentMessages nếu đang xem phòng này)
            if (this.messagesCache[conversationId]) {
              const isMyMessage = this.messagesCache[conversationId].some(m => (m._id || m.id) === (newMessage._id || newMessage.id));
              if (!isMyMessage) {
                this.messagesCache[conversationId].push(newMessage);
                
                // Gửi thông báo Đã Nhận (Deliver)
                if (window.Echo) {
                  api.post(`/conversations/${conversationId}/deliver`, { message_id: newMessage._id || newMessage.id })
                    .catch(err => console.error('Lỗi báo đã nhận:', err));
                }
              }
            }

            // 2. Cập nhật danh sách hội thoại bên trái
            const convIndex = this.conversations.findIndex(c => c.id === conversationId);
            if (convIndex !== -1) {
              this.conversations[convIndex].last_message = newMessage;
              this.conversations[convIndex].updated_at = newMessage.created_at;

              // Tăng unread nếu không phải phòng đang mở và không phải tin nhắn của mình
              const authStore = useAuthStore();
              if (this.activeConversationId !== conversationId && newMessage.sender_id !== authStore.user?.id) {
                this.conversations[convIndex].unread = (this.conversations[convIndex].unread || 0) + 1;

                const convObj = this.conversations[convIndex];
                const isMutedNow = Boolean(convObj.is_muted) && (!convObj.muted_until || new Date(convObj.muted_until).getTime() > Date.now());
                if (!isMutedNow) {
                import('./notificationStore.js').then(({ useNotificationStore }) => {
                  const notificationStore = useNotificationStore();
                  const conversation = this.conversations[convIndex];

                  let targetName = 'Ai đó';
                  let targetAvatar = '';
                  let isGroup = conversation.is_group;
                  let groupName = conversation.name || 'Nhóm';
                  
                  let actualSenderName = 'Ai đó';
                  if (conversation.participants) {
                    const sender = conversation.participants.find(p => p.user_id === newMessage.sender_id);
                    if (sender && sender.user) {
                      actualSenderName = sender.user.name;
                    }
                  }
                  
                  if (isGroup) {
                    targetName = groupName;
                    targetAvatar = conversation.avatar || '';
                  } else if (conversation.participants && authStore.user?.id) {
                    const participant = conversation.participants.find(p => p.user_id !== authStore.user.id);
                    if (participant && participant.user) {
                      targetName = participant.user.name || 'Ai đó';
                      targetAvatar = participant.user.avatar || '';
                    }
                  }
                  
                  if (!targetAvatar) {
                    targetAvatar = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(targetName || 'U') + '&background=random';
                  }

                  let contentDisplay = newMessage.content;
                  if (!contentDisplay && newMessage.type !== 'text') {
                     contentDisplay = 'Đã gửi tệp đính kèm';
                  }
                  notificationStore.showToast({
                    id: 'msg_' + (newMessage._id || newMessage.id),
                    type: 'NewMessageNoti',
                    data: {
                      is_group: isGroup,
                      group_name: groupName,
                      sender_name: targetName,
                      actual_sender_name: actualSenderName,
                      content: contentDisplay,
                      avatar: targetAvatar,
                      conversation_id: conversationId
                    }
                  });
                });
                }
              }

              // Đưa lên đầu nhóm (giữ các hội thoại đã ghim ở trên cùng)
              this.sortConversations();
            }
          })
          .listen('MessageDelivered', (e) => {
            const convIndex = this.conversations.findIndex(c => c.id === conversationId);
            if (convIndex !== -1 && this.conversations[convIndex].participants) {
                const p = this.conversations[convIndex].participants.find(p => p.user_id === e.user_id);
                if (p) {
                    if (!p.last_delivered_message_id || e.message_id > p.last_delivered_message_id) {
                        p.last_delivered_message_id = e.message_id;
                    }
                }
            }
          })
          .listen('MessageRead', (e) => {
            const convIndex = this.conversations.findIndex(c => c.id === conversationId);
            if (convIndex !== -1 && this.conversations[convIndex].participants) {
                const p = this.conversations[convIndex].participants.find(p => p.user_id === e.user_id);
                if (p) {
                    if (!p.last_read_message_id || e.message_id > p.last_read_message_id) {
                        p.last_read_message_id = e.message_id;
                        p.last_delivered_message_id = e.message_id;
                    }
                }
            }
          })
          .listen('MessageUpdated', (e) => {
            const updatedMsg = e.message || e;
            this.applyUpdatedMessage(updatedMsg);
          })
          .listen('GroupUpdated', (e) => {
            const updatedConv = e.conversation;
            if (updatedConv && updatedConv.id) {
              const idx = this.conversations.findIndex(c => c.id === updatedConv.id);
              if (idx !== -1) {
                this.conversations[idx] = {
                  ...this.conversations[idx],
                  ...updatedConv,
                };
              }
            }
          })
          .listenForWhisper('typing', (e) => {
            this.setTypingState(conversationId, e.user, e.typing);
          });
      }
    },
    
    setTypingState(conversationId, user, isTyping) {
      if (!this.typingUsers[conversationId]) {
        this.typingUsers[conversationId] = [];
      }
      
      const users = this.typingUsers[conversationId];
      const index = users.findIndex(u => u.id === user.id);
      
      if (isTyping) {
        if (index === -1) {
          const timeoutId = setTimeout(() => {
            this.setTypingState(conversationId, user, false);
          }, 3000);
          users.push({ ...user, timeoutId });
        } else {
          clearTimeout(users[index].timeoutId);
          users[index].timeoutId = setTimeout(() => {
            this.setTypingState(conversationId, user, false);
          }, 3000);
        }
      } else {
        if (index !== -1) {
          clearTimeout(users[index].timeoutId);
          users.splice(index, 1);
        }
      }
    },

    broadcastTyping(conversationId, isTyping = true) {
      const authStore = useAuthStore();
      if (!window.Echo || !authStore.user) return;
      
      const channel = window.Echo.private(`chat.${conversationId}`);
      if (channel) {
        channel.whisper('typing', {
          user: {
            id: authStore.user.id,
            name: authStore.user.name,
            avatar: authStore.user.avatar
          },
          typing: isTyping
        });
      }
    },

    leaveChannel(conversationId) {
      if (window.Echo) {
        window.Echo.leave(`chat.${conversationId}`);
      }
    },
    async searchUsers(keyword) {
      if (!keyword || keyword.trim() === '') {
        this.searchResults = [];
        return;
      }

      this.isSearching = true;
      try {
        const response = await api.get(`/search?q=${keyword}`);
        this.searchResults = response.data;
      } catch (error) {
        console.error('Lỗi tìm kiếm người dùng:', error);
      } finally {
        this.isSearching = false;
      }
    },

    async startConversation(targetUserId) {
      try {
        const response = await api.post('/1on1', { target_user_id: targetUserId });
        const conversation = response.data;

        // Cập nhật lại danh sách hội thoại để lôi phòng mới về
        await this.fetchConversations();

        // Kích hoạt phòng chat này
        this.activeConversationId = conversation.id;

        // Xóa kết quả tìm kiếm để đóng dropdown
        this.searchResults = [];

        return conversation;
      } catch (error) {
        console.error('Lỗi bắt đầu cuộc hội thoại:', error);
        throw error;
      }
    },

    async createGroupConversation(name, userIds) {
      try {
        const response = await api.post('/groups', { name, user_ids: userIds });
        const conversation = response.data;
        
        await this.fetchConversations();
        this.activeConversationId = conversation.id;
        
        return conversation;
      } catch (error) {
        console.error('Lỗi tạo nhóm:', error);
        throw error;
      }
    },
    
    async addGroupMembers(conversationId, userIds) {
      try {
        const response = await api.post(`/groups/${conversationId}/members`, { user_ids: userIds });
        const updatedConversation = response.data;
        
        const index = this.conversations.findIndex(c => c.id === conversationId);
        if (index !== -1) {
          this.conversations[index] = updatedConversation;
        }
        return updatedConversation;
      } catch (error) {
        console.error('Lỗi thêm thành viên:', error);
        throw error;
      }
    },
    
    async removeGroupMember(conversationId, userId) {
      try {
        await api.delete(`/groups/${conversationId}/members/${userId}`);
        
        const index = this.conversations.findIndex(c => c.id === conversationId);
        if (index !== -1) {
          this.conversations[index].participants = this.conversations[index].participants.filter(p => p.user_id !== userId);
        }
      } catch (error) {
        console.error('Lỗi xoá thành viên:', error);
        throw error;
      }
    },

    async updateGroupMemberRole(conversationId, userId, role) {
      try {
        const response = await api.patch(`/groups/${conversationId}/members/${userId}/role`, { role });
        const updatedConversation = response.data.conversation;
        if (updatedConversation) {
          const index = this.conversations.findIndex(c => c.id === conversationId);
          if (index !== -1) {
            this.conversations[index] = updatedConversation;
          }
        }
        return response.data;
      } catch (error) {
        console.error('Lỗi phân quyền thành viên:', error);
        throw error;
      }
    },
    
    async updateGroupInfo(conversationId, name, avatarFile) {
      try {
        const formData = new FormData();
        if (name) formData.append('name', name);
        if (avatarFile) formData.append('avatar', avatarFile);
        
        formData.append('_method', 'PUT');
        
        const response = await api.post(`/groups/${conversationId}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        
        const updatedConversation = response.data;
        const index = this.conversations.findIndex(c => c.id === conversationId);
        if (index !== -1) {
          this.conversations[index] = updatedConversation;
        }
        return updatedConversation;
      } catch (error) {
        console.error('Lỗi cập nhật thông tin nhóm:', error);
        throw error;
      }
    },

    async fetchConversations() {
      this.isLoading = true;
      try {
        const response = await api.get('/conversations');
        this.conversations = response.data;
        this.sortConversations();
        
        // Lắng nghe tất cả các phòng chat để nhận tin nhắn real-time mọi lúc
        this.conversations.forEach(conv => {
          this.listenForMessages(conv.id);
        });
      } catch (error) {
        console.error('Lỗi lấy danh sách hội thoại:', error);
      } finally {
        this.isLoading = false;
      }
    },

    async fetchMessages(conversationId) {
      this.activeConversationId = conversationId;

      // Reset unread count when opening the conversation
      const convIndex = this.conversations.findIndex(c => c.id === conversationId);
      if (convIndex !== -1) {
        this.conversations[convIndex].unread = 0;
      }

      // 1. KIỂM TRA CACHE TRƯỚC
      // Nếu kho chứa đã có data của phòng này, lôi ra xài luôn và DỪNG LẠI (Không gọi API)
      if (this.messagesCache[conversationId]) {
        // Gán màn hình bằng mảng trong cache
        this.currentMessages = this.messagesCache[conversationId];
        return;
      }

      // 2. NẾU CACHE TRỐNG (Lần đầu mở) -> Dọn màn hình và gọi API
      this.currentMessages = [];
      this.isLoadingMessages = true;

      try {
        const response = await api.get(`/conversations/${conversationId}/messages`);
        const fetchedMessages = response.data.data || response.data;

        // 3. LƯU VÀO CACHE BẢO QUẢN
        this.messagesCache[conversationId] = fetchedMessages;

        // 4. HIỂN THỊ RA MÀN HÌNH
        this.currentMessages = this.messagesCache[conversationId];

        // 5. Gửi trạng thái Đã Xem
        if (fetchedMessages.length > 0) {
            const latestMsg = fetchedMessages[fetchedMessages.length - 1];
            api.post(`/conversations/${conversationId}/read`, { message_id: latestMsg._id || latestMsg.id })
              .catch(err => console.error('Lỗi báo đã xem:', err));
        }

      } catch (error) {
        console.error('Lỗi lấy tin nhắn:', error);
      } finally {
        this.isLoadingMessages = false;
      }
    },

    async sendMessage(conversationId, content) {
      const authStore = useAuthStore();

      // 1. TẠO TIN NHẮN ẢO (Fake Message)
      const tempId = 'temp_' + Date.now(); // Tạo ID tạm thời
      const tempMessage = {
        _id: tempId,
        id: tempId, // keep id for fallback
        conversation_id: conversationId,
        sender_id: authStore.user?.id, // ID của chính bạn
        content: content,
        type: 'text',
        created_at: new Date().toISOString(), // Lấy giờ hiện tại trên máy
        status: 'sending'
      };

      // 2. NHÉT NGAY VÀO MÀN HÌNH (Giao diện lạc quan)
      if (this.activeConversationId === conversationId) {
        this.currentMessages.push(tempMessage);
      }

      try {
        // 3. ÂM THẦM GỬI LÊN SERVER
        const response = await api.post(`/conversations/${conversationId}/messages`, {
          content: content,
          type: 'text'
        });

        const realMessage = response.data;
        realMessage.status = 'sent';

        // 4. TRÁO ĐỔI TIN NHẮN ẢO THÀNH TIN NHẮN THẬT
        if (this.activeConversationId === conversationId) {
          const index = this.currentMessages.findIndex(m => m._id === tempId || m.id === tempId);
          if (index !== -1) {
            const realExists = this.currentMessages.some(m => (m._id || m.id) === (realMessage._id || realMessage.id) && !String(m.id).startsWith('temp_'));
            if (realExists) {
              this.currentMessages.splice(index, 1); // Đã nhận qua Echo, xoá tin ảo
            } else {
              this.currentMessages[index] = realMessage; // Ghi đè bằng data thật
            }
          }
        }

        // 5. Cập nhật danh sách hội thoại bên trái
        const convIndex = this.conversations.findIndex(c => c.id === conversationId);
        if (convIndex !== -1) {
          this.conversations[convIndex].last_message = realMessage;
          this.conversations[convIndex].updated_at = realMessage.created_at;
          this.sortConversations();
        }

        return realMessage;
      } catch (error) {
        console.error('Lỗi gửi tin nhắn:', error);

        // NẾU LỖI: Cập nhật trạng thái thành failed
        if (this.activeConversationId === conversationId) {
          const index = this.currentMessages.findIndex(m => m._id === tempId || m.id === tempId);
          if (index !== -1) {
            this.currentMessages[index].status = 'failed';
          }
        }
        throw error;
      }
    },

    async fetchStickers(force = false) {
      if (!force && this.stickerPacks.length > 0) return this.stickerPacks;
      this.isLoadingStickers = true;
      try {
        const response = await api.get('/stickers');
        this.stickerPacks = response.data || [];
        return this.stickerPacks;
      } catch (error) {
        console.error('Lỗi tải danh sách sticker:', error);
        return [];
      } finally {
        this.isLoadingStickers = false;
      }
    },

    async sendStickerMessage(conversationId, sticker) {
      const authStore = useAuthStore();
      const tempId = 'temp_sticker_' + Date.now();
      const metadata = {
        sticker_id: sticker.id,
        pack_id: sticker.pack_id,
        sticker_url: sticker.image_url,
        format: sticker.format || 'png',
        alt: sticker.code || 'Sticker',
      };

      const tempMessage = {
        _id: tempId,
        id: tempId,
        conversation_id: conversationId,
        sender_id: authStore.user?.id,
        content: '[Nhãn dán]',
        type: 'sticker',
        metadata,
        attachments: [],
        created_at: new Date().toISOString(),
        status: 'sending',
      };

      if (this.activeConversationId === conversationId) {
        this.currentMessages.push(tempMessage);
      }

      try {
        const response = await api.post(`/conversations/${conversationId}/messages`, {
          type: 'sticker',
          content: '[Nhãn dán]',
          metadata,
        });

        const realMessage = response.data;
        realMessage.status = 'sent';

        if (this.activeConversationId === conversationId) {
          const index = this.currentMessages.findIndex(m => m._id === tempId || m.id === tempId);
          if (index !== -1) {
            const realExists = this.currentMessages.some(
              m => (m._id || m.id) === (realMessage._id || realMessage.id) && !String(m.id).startsWith('temp_')
            );
            if (realExists) {
              this.currentMessages.splice(index, 1);
            } else {
              this.currentMessages[index] = realMessage;
            }
          }
        }

        const convIndex = this.conversations.findIndex(c => c.id === conversationId);
        if (convIndex !== -1) {
          this.conversations[convIndex].last_message = realMessage;
          this.conversations[convIndex].updated_at = realMessage.created_at;
          const [movedConv] = this.conversations.splice(convIndex, 1);
          this.conversations.unshift(movedConv);
        }

        return realMessage;
      } catch (error) {
        console.error('Lỗi gửi sticker:', error);
        if (this.activeConversationId === conversationId) {
          const index = this.currentMessages.findIndex(m => m._id === tempId || m.id === tempId);
          if (index !== -1) {
            this.currentMessages[index].status = 'failed';
          }
        }
        throw error;
      }
    },
    async sendFileMessage(conversationId, { attachments, content, msgType }) {
      const authStore = useAuthStore();

      // 1. Tạo tin nhắn ảo (Optimistic UI)
      const tempId = 'temp_file_' + Date.now();
      
      const metadata = attachments.length === 1 
        ? { file_name: attachments[0].file_name, file_size: attachments[0].file_size, file_type: attachments[0].file_type }
        : { file_count: attachments.length };
        
      const tempMessage = {
        _id: tempId,
        id: tempId,
        conversation_id: conversationId,
        sender_id: authStore.user?.id,
        content: content || null,
        type: msgType,
        metadata: metadata,
        attachments: attachments,
        created_at: new Date().toISOString(),
        status: 'sending',
      };

      if (this.activeConversationId === conversationId) {
        this.currentMessages.push(tempMessage);
      }

      try {
        // 2. Gửi lên server
        const response = await api.post(`/conversations/${conversationId}/messages`, {
          content: content || null,
          type: msgType,
          attachments: attachments,
        });

        const realMessage = response.data;
        realMessage.status = 'sent';

        // 3. Tráo tin nhắn ảo → tin nhắn thật
        if (this.activeConversationId === conversationId) {
          const idx = this.currentMessages.findIndex(m => m._id === tempId || m.id === tempId);
          if (idx !== -1) {
            const realExists = this.currentMessages.some(m => (m._id || m.id) === (realMessage._id || realMessage.id) && !String(m.id).startsWith('temp_'));
            if (realExists) {
              this.currentMessages.splice(idx, 1);
            } else {
              this.currentMessages[idx] = realMessage;
            }
          }
        }

        // 4. Cập nhật danh sách hội thoại
        const convIndex = this.conversations.findIndex(c => c.id === conversationId);
        if (convIndex !== -1) {
          this.conversations[convIndex].last_message = realMessage;
          this.conversations[convIndex].updated_at = realMessage.created_at;
          const [movedConv] = this.conversations.splice(convIndex, 1);
          this.conversations.unshift(movedConv);
        }

        return realMessage;
      } catch (error) {
        // Rollback: Đổi thành failed
        if (this.activeConversationId === conversationId) {
          const idx = this.currentMessages.findIndex(m => m._id === tempId || m.id === tempId);
          if (idx !== -1) this.currentMessages[idx].status = 'failed';
        }
        console.error('Lỗi gửi file:', error);
        throw error;
      }
    },

    toggleSelectionMode(value) {
      if (value !== undefined) {
        this.isSelectionMode = value;
      } else {
        this.isSelectionMode = !this.isSelectionMode;
      }
      if (!this.isSelectionMode) {
        this.selectedMessageIds = [];
      }
    },

    toggleMessageSelection(messageId) {
      const index = this.selectedMessageIds.indexOf(messageId);
      if (index !== -1) {
        this.selectedMessageIds.splice(index, 1);
        return;
      }

      // Only allow selection if validSequenceMessageIds allows it
      if (this.validSequenceMessageIds === null || this.validSequenceMessageIds.includes(String(messageId))) {
        this.selectedMessageIds.push(messageId);
      }
    },

    async forwardMessages(payload) {
      try {
        const response = await api.post('/messages/forward', payload);
        
        // After successfully forwarding, exit selection mode
        this.toggleSelectionMode(false);
        
        // Cập nhật optimistic UI cho người gửi
        if (response.data && response.data.messages) {
          const newMessages = response.data.messages;
          newMessages.forEach(msg => {
            // Cập nhật cache nếu đã có
            if (this.messagesCache[msg.conversation_id]) {
              const cacheExists = this.messagesCache[msg.conversation_id].some(m => (m._id || m.id) === (msg._id || msg.id));
              if (!cacheExists) {
                this.messagesCache[msg.conversation_id].push(msg);
              }
            }

            // Nếu tin nhắn được forward vào phòng đang mở
            if (this.activeConversationId === msg.conversation_id) {
              const realExists = this.currentMessages.some(m => (m._id || m.id) === (msg._id || msg.id));
              if (!realExists) {
                this.currentMessages.push(msg);
              }
            }
          });
        }
        
        await this.fetchConversations();
        
        return response.data;
      } catch (error) {
        console.error('Lỗi chuyển tiếp tin nhắn:', error);
        throw error;
      }
    },

    applyUpdatedMessage(updatedMsg) {
      if (!updatedMsg) return;
      const msgId = String(updatedMsg._id || updatedMsg.id);
      const convId = updatedMsg.conversation_id;

      // 1. Cập nhật trong messagesCache
      if (convId && this.messagesCache[convId]) {
        const idx = this.messagesCache[convId].findIndex(m => String(m._id || m.id) === msgId);
        if (idx !== -1) {
          this.messagesCache[convId][idx] = {
            ...this.messagesCache[convId][idx],
            ...updatedMsg,
          };
        }
      }

      // 2. Cập nhật last_message trong danh sách conversations
      const convIndex = this.conversations.findIndex(c => c.id === convId);
      if (convIndex !== -1 && this.conversations[convIndex].last_message) {
        const lastMsgId = String(this.conversations[convIndex].last_message._id || this.conversations[convIndex].last_message.id);
        if (lastMsgId === msgId) {
          this.conversations[convIndex].last_message = {
            ...this.conversations[convIndex].last_message,
            ...updatedMsg,
          };
        }
      }
    },

    async editMessage(messageId, newContent) {
      try {
        const response = await api.put(`/messages/${messageId}`, { content: newContent });
        this.applyUpdatedMessage(response.data);
        return response.data;
      } catch (error) {
        console.error('Lỗi chỉnh sửa tin nhắn:', error);
        throw error;
      }
    },

    async recallMessage(messageId) {
      try {
        const response = await api.delete(`/messages/${messageId}`);
        const updatedMsg = response.data?.data || response.data;
        if (updatedMsg && (updatedMsg._id || updatedMsg.id)) {
          this.applyUpdatedMessage(updatedMsg);
        }
        return response.data;
      } catch (error) {
        console.error('Lỗi thu hồi tin nhắn:', error);
        throw error;
      }
    },

    async fetchMessageHistory(messageId) {
      try {
        const response = await api.get(`/messages/${messageId}/history`);
        return response.data;
      } catch (error) {
        console.error('Lỗi lấy lịch sử tin nhắn:', error);
        throw error;
      }
    },

    async reactToMessage(messageId, emoji) {
      const authStore = useAuthStore();
      const myId = Number(authStore.user?.id);
      const myName = authStore.user?.name || 'Bạn';
      const msgIdStr = String(messageId);

      // Optimistic UI update
      const targetMsg = this.currentMessages.find(m => String(m._id || m.id) === msgIdStr);
      const prevReactions = targetMsg ? JSON.parse(JSON.stringify(targetMsg.reactions || [])) : null;

      if (targetMsg && myId) {
        const list = Array.isArray(targetMsg.reactions) ? [...targetMsg.reactions] : [];
        const existingIdx = list.findIndex(r => Number(r.user_id) === myId);
        if (existingIdx !== -1) {
          if (list[existingIdx].emoji === emoji) {
            list.splice(existingIdx, 1);
          } else {
            list[existingIdx] = { ...list[existingIdx], emoji, reacted_at: new Date().toISOString() };
          }
        } else {
          list.push({ user_id: myId, user_name: myName, emoji, reacted_at: new Date().toISOString() });
        }
        targetMsg.reactions = list;
      }

      try {
        const response = await api.post(`/messages/${messageId}/react`, { emoji });
        this.applyUpdatedMessage(response.data);
        return response.data;
      } catch (error) {
        if (targetMsg && prevReactions !== null) {
          targetMsg.reactions = prevReactions;
        }
        console.error('Lỗi thả cảm xúc tin nhắn:', error);
        throw error;
      }
    },

    async searchConversationMessages(conversationId, query) {
      const q = (query || '').trim();
      if (!conversationId || !q) {
        this.conversationSearchResults = [];
        return [];
      }
      this.isSearchingMessages = true;
      try {
        const response = await api.get(`/conversations/${conversationId}/messages/search`, {
          params: { q, limit: 30 },
        });
        this.conversationSearchResults = response.data?.data || [];
        return this.conversationSearchResults;
      } catch (error) {
        console.error('Lỗi tìm kiếm tin nhắn trong hội thoại:', error);
        this.conversationSearchResults = [];
        return [];
      } finally {
        this.isSearchingMessages = false;
      }
    },

    clearConversationSearch() {
      this.conversationSearchResults = [];
      this.isSearchingMessages = false;
    },

    sortConversations() {
      this.conversations.sort((a, b) => {
        const aPinned = Boolean(a.is_pinned);
        const bPinned = Boolean(b.is_pinned);
        if (aPinned !== bPinned) return aPinned ? -1 : 1;
        if (aPinned && bPinned) {
          const aPinTime = a.pinned_at ? new Date(a.pinned_at).getTime() : 0;
          const bPinTime = b.pinned_at ? new Date(b.pinned_at).getTime() : 0;
          if (aPinTime !== bPinTime) return bPinTime - aPinTime;
        }
        const aTime = a.updated_at ? new Date(a.updated_at).getTime() : 0;
        const bTime = b.updated_at ? new Date(b.updated_at).getTime() : 0;
        return bTime - aTime;
      });
    },

    async togglePinConversation(conversationId) {
      const conv = this.conversations.find(c => c.id === conversationId);
      if (!conv) return;

      const targetPin = !conv.is_pinned;
      if (targetPin) {
        const pinnedCount = this.conversations.filter(c => c.is_pinned).length;
        if (pinnedCount >= 5) {
          throw new Error('Bạn chỉ có thể ghim tối đa 5 cuộc hội thoại.');
        }
      }

      const response = await api.patch(`/conversations/${conversationId}/pin`, {
        is_pinned: targetPin,
      });

      conv.is_pinned = Boolean(response.data?.is_pinned);
      conv.pinned_at = response.data?.pinned_at || null;
      this.sortConversations();
      return response.data;
    },

    async muteConversation(conversationId, { mute = true, duration_minutes = null, forever = false } = {}) {
      const conv = this.conversations.find(c => c.id === conversationId);
      if (!conv) return;

      const response = await api.patch(`/conversations/${conversationId}/mute`, {
        mute,
        duration_minutes,
        forever,
      });

      conv.is_muted = Boolean(response.data?.is_muted);
      conv.muted_until = response.data?.muted_until || null;
      return response.data;
    }
  }
});
