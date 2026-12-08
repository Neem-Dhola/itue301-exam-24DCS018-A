const EventEmitter = require('events');
class ParcelEvents extends EventEmitter {}
module.exports = new ParcelEvents(); // one shared instance
