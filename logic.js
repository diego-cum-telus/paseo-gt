function tripTotal(trips) {
  return (trips || []).reduce((sum, t) => sum + t.price * t.people, 0);
}

module.exports = { tripTotal };
