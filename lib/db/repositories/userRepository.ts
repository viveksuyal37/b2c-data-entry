import { User } from "@/entities/user.entity";
import { getDataSource } from "../index";

export class UserRepository {
  static async findAll() {
    const dataSource = await getDataSource();
    const repository = dataSource.getRepository(User);
    return repository.find({
      select: ["id", "name", "email", "isActive", "createdAt", "updatedAt"],
    });
  }

  static async findById(id: string) {
    const dataSource = await getDataSource();
    const repository = dataSource.getRepository(User);
    return repository.findOne({
      where: { id },
      select: ["id", "name", "email", "isActive", "createdAt", "updatedAt"],
    });
  }

  static async findByEmail(email: string) {
    const dataSource = await getDataSource();
    const repository = dataSource.getRepository(User);
    return repository.findOne({ where: { email } });
  }

  static async create(userData: Partial<User>) {
    const dataSource = await getDataSource();
    const repository = dataSource.getRepository(User);
    const user = repository.create(userData);
    return repository.save(user);
  }

  static async update(id: string, userData: Partial<User>) {
    const dataSource = await getDataSource();
    const repository = dataSource.getRepository(User);
    await repository.update(id, userData);
    return this.findById(id);
  }

  static async delete(id: string) {
    const dataSource = await getDataSource();
    const repository = dataSource.getRepository(User);
    const user = await repository.findOne({ where: { id } });
    if (user) {
      await repository.remove(user);
    }
    return user;
  }
}

