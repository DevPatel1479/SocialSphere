/**
 * Data access layer for the `users` collection.
 * Isolates Mongoose calls so services remain testable and decoupled from the DB.
 */
export class UserRepository {
  constructor(userModel) {
    this.userModel = userModel;
  }

  async create(userData) {
    const doc = await this.userModel.create(userData);
    return doc.toObject();
  }

  async findById(id) {
    return this.userModel.findById(id).lean();
  }

  async findByEmail(email, { includePassword = false } = {}) {
    const query = this.userModel.findOne({ email: email.toLowerCase() });
    if (includePassword) {
      query.select('+passwordHash');
    }
    return query.lean();
  }

  async findByUsername(username) {
    return this.userModel.findOne({ username: username.toLowerCase() }).lean();
  }

  async existsByEmailOrUsername(email, username) {
    return this.userModel
      .findOne({
        $or: [
          { email: email.toLowerCase() },
          { username: username.toLowerCase() },
        ],
      })
      .select('email username')
      .lean();
  }
}
