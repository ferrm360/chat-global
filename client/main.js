// /client/main.js
import './main.html';
import './routes.js';           
import { Template } from 'meteor/templating';
import { Accounts } from 'meteor/accounts-base';
import { Meteor } from 'meteor/meteor';
import { Session } from 'meteor/session';
import { Tracker } from 'meteor/tracker';
import { ReactiveVar } from 'meteor/reactive-var';
import { FlowRouter } from 'meteor/ostrio:flow-router-extra';

import { Messages, TypingStatus } from '/lib/messages';

Accounts.ui.config({
  passwordSignupFields: 'USERNAME_AND_EMAIL'
});


Template.MainLayout.helpers({
  currentPage() {
    const routeName = FlowRouter.getRouteName();
    if (routeName === 'chat') return 'ChatPage';
    if (routeName === 'perfil') return 'PerfilPage';
    return 'HomePage';
  }
});

Template.ChatPage.onCreated(function () {
  this.errorMessage = new ReactiveVar(null);

  this.autorun(() => {
    this.subscribe('messages.latest');
    this.subscribe('typingStatus');
  });

  Session.setDefault('isTyping', false);
});

Template.ChatPage.onRendered(function () {
  const self = this;

  self.autorun(() => {
    Messages.find().count(); // reactive trigger

    Tracker.afterFlush(() => {
      const box = self.find('#messagesList');
      if (box) {
        box.scrollTop = box.scrollHeight;
      }
    });
  });
});


Template.ChatPage.helpers({
  messages() {
    return Messages.find({}, { sort: { createdAt: 1 } });
  },

  isAdmin() {
    const u = Meteor.user();
    return u && u.username === 'admin';
  },

  formatTime(date) {
    return date ? date.toLocaleTimeString() : "";
  },

  typingText() {
    const me = Meteor.userId();
    const list = TypingStatus.find({ typing: true }).fetch();
    if (!list.length) return "";

    const others = list.filter(u => u.userId !== me);
    const finalList = others.length ? others : list;

    if (finalList.length === 1)
      return `${finalList[0].username} está escribiendo…`;

    return `${finalList.length} usuarios están escribiendo…`;
  },

  errorMessage() {
    return Template.instance().errorMessage.get();
  },

  isMine(userId) {
    return Meteor.userId() === userId;
  }
});

Template.ChatPage.events({
  'submit #newMessageForm'(e, instance) {
    e.preventDefault();
    const input = instance.find('#newMessageInput');
    if (!input) return;

    const txt = input.value.trim();
    input.value = "";

    instance.errorMessage.set(null);

    Meteor.call('messages.insertMessage', txt, (err) => {
      if (err) {
        instance.errorMessage.set(err.reason);
        return;
      }

      Session.set('isTyping', false);
      Meteor.call('messages.setTyping', false);
    });
  },

  'click #clearChatBtn'(e, instance) {
    e.preventDefault();
    if (!confirm("¿Seguro?")) return;

    Meteor.call('messages.clearAll', (err) => {
      if (err) instance.errorMessage.set(err.reason);
    });
  },

  'keyup #newMessageInput, keydown #newMessageInput, blur #newMessageInput'(e) {
    const value = e.target.value.trim();
    const typing = Session.get('isTyping');

    if (e.type === 'blur') {
      if (typing) {
        Session.set('isTyping', false);
        Meteor.call('messages.setTyping', false);
      }
      return;
    }

    if (!value && typing) {
      Session.set('isTyping', false);
      Meteor.call('messages.setTyping', false);
    }

    if (value && !typing) {
      Session.set('isTyping', true);
      Meteor.call('messages.setTyping', true);
    }
  }
});


Template.PerfilPage.helpers({
  primaryEmail(user) {
    return user?.emails?.[0]?.address;
  }
});
