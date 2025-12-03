// /lib/messages.js
import { Mongo } from 'meteor/mongo';
import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check';

export const Messages = new Mongo.Collection('messages');
export const TypingStatus = new Mongo.Collection('typingStatus');

if (Meteor.isServer) {
  Messages.deny({
    insert() { return true; },
    update() { return true; },
    remove() { return true; },
  });

  TypingStatus.deny({
    insert() { return true; },
    update() { return true; },
    remove() { return true; },
  });

  Meteor.methods({
    async 'messages.insertMessage'(texto) {
      check(texto, String);

      if (!this.userId) {
        throw new Meteor.Error('not-authorized', 'Debes iniciar sesión.');
      }

      const clean = texto.trim();
      if (!clean) {
        throw new Meteor.Error('empty', 'El mensaje está vacío.');
      }
      if (clean.length > 500) {
        throw new Meteor.Error('too-long', 'Máximo 500 caracteres.');
      }

      const user = await Meteor.userAsync();
      const username = user?.username || 'anon';

      await Messages.insertAsync({
        texto: clean,
        userId: this.userId,
        username,
        createdAt: new Date()
      });

      await TypingStatus.updateAsync(
        { userId: this.userId },
        {
          $set: {
            userId: this.userId,
            username,
            typing: false,
            updatedAt: new Date()
          }
        },
        { upsert: true }
      );
    },

    // Limpiar todo el chat (solo admin)
    async 'messages.clearAll'() {
      if (!this.userId) {
        throw new Meteor.Error('not-authorized');
      }

      const user = await Meteor.userAsync();
      if (user?.username !== 'admin') {
        throw new Meteor.Error('not-admin', 'Solo admin puede limpiar el chat.');
      }

      await Messages.removeAsync({});
    },

    // Marcar si el usuario está escribiendo
    async 'messages.setTyping'(isTyping) {
      check(isTyping, Boolean);

      if (!this.userId) {
        throw new Meteor.Error('not-authorized');
      }

      const user = await Meteor.userAsync();
      const username = user?.username || 'anon';

      await TypingStatus.updateAsync(
        { userId: this.userId },
        {
          $set: {
            userId: this.userId,
            username,
            typing: isTyping,
            updatedAt: new Date()
          }
        },
        { upsert: true }
      );
    }
  });
}
