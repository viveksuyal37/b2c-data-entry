import { GeneralSetting } from "@/entities/general-setting.entity";
import { getDataSource } from "@/lib/db";


export class GeneralSettingService {

    /* -------------------------------------------------------------------------- */
    /*                               Repositories                                 */
    /* -------------------------------------------------------------------------- */

    private static async getRepository() {
        const dataSource = await getDataSource();
        return dataSource.getRepository(GeneralSetting);
    }


    /* -------------------------------------------------------------------------- */
    /*                               Get Settings                                  */
    /* -------------------------------------------------------------------------- */

    /**
     * Get general settings
     * Creates default row if not exists
     */
    static async getSettings(): Promise<GeneralSetting> {
        const repository = await this.getRepository();

        let settings = await repository.findOne({ where: {} });

        if (!settings) {
            settings = repository.create({});
            settings = await repository.save(settings);
        }

        return settings;
    }
}