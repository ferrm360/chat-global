// /server/publications.js
import { Meteor } from 'meteor/meteor';
import { Messages, TypingStatus } from '/lib/messages';

Meteor.publish('messages.latest', function () {
  return Messages.find({}, {
    sort: { createdAt: -1 },
    limit: 50
  });
});

Meteor.publish('typingStatus', function () {
  return TypingStatus.find({ typing: true });
});
