import * as readline from 'readline';
import 'reflect-metadata';
import { CityEntity, CountryEntity, StateEntity } from '../entities';
import { Status } from '../enums/status.enum';
import { AppDataSource } from '../lib/db/data-source';
import countriesData from './data/countriesStatesCities.json';

interface CountryData {
    name: string;
    iso2: string;
    iso3: string;
    phoneCode: string;
    capital: string;
    currency: string;
    currencyName: string;
    currencySymbol: string;
    timezones: Array<{
        zoneName: string;
        gmtOffset: number;
        gmtOffsetName: string;
        abbreviation: string;
        tzName: string;
    }>;
    latitude: string;
    longitude: string;
    emoji: string;
    emojiUnicode: string;
    states: StateData[];
}

interface StateData {
    name: string;
    stateCode?: string;
    latitude: string;
    longitude: string;
    cities: CityData[];
}

interface CityData {
    name: string;
    latitude: string;
    longitude: string;
}

function createPoint(latitude: string, longitude: string) {
    return {
        type: 'Point' as const,
        coordinates: [parseFloat(longitude), parseFloat(latitude)]
    } as any; // TypeORM Point type
}

function askUserConfirmation(): Promise<boolean> {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question(
            '⚠️  This will seed a large amount of data (countries, states, and cities). This may take several minutes.\n' +
            '   Do you want to proceed? (y/N): ',
            (answer) => {
                rl.close();
                resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
            }
        );
    });
}

async function seedCountriesStatesCities() {
    try {
        if (!AppDataSource.isInitialized) {
            await AppDataSource.initialize();
            console.log('✅ Data Source has been initialized!');
        }


        // Only ask for confirmation if running in an interactive terminal
        if (process.stdin.isTTY) {
            const shouldProceed = await askUserConfirmation();

            if (!shouldProceed) {
                console.log('⏭️  Seeding cancelled by user.');
                return;
            }
        } else {
            console.log('🤖 Running in non-interactive mode (Docker/CI), proceeding automatically...');
        }
        console.log('🚀 Starting countries, states, and cities seeding...');

        const countryRepository = AppDataSource.getRepository(CountryEntity);
        const stateRepository = AppDataSource.getRepository(StateEntity);
        const cityRepository = AppDataSource.getRepository(CityEntity);

        let countryCount = 0;
        let stateCount = 0;
        let cityCount = 0;

        for (const countryData of countriesData as CountryData[]) {
            // Check if country already exists
            const existingCountry = await countryRepository.findOne({
                where: { iso2: countryData.iso2 }
            });

            if (existingCountry) {
                console.log(`⏭️  Country ${countryData.name} already exists, skipping...`);
                continue;
            }

            // Create country
            const country = countryRepository.create({
                name: countryData.name,
                iso2: countryData.iso2,
                iso3: countryData.iso3,
                phoneCode: countryData.phoneCode,
                capital: countryData.capital,
                currency: countryData.currency,
                currencyName: countryData.currencyName,
                currencySymbol: countryData.currencySymbol,
                timezones: countryData.timezones,
                location: createPoint(countryData.latitude, countryData.longitude),
                emoji: countryData.emoji,
                emojiUnicode: countryData.emojiUnicode,
                status: Status.ACTIVE
            });

            const savedCountry = await countryRepository.save(country);
            countryCount++;
            console.log(`✅ Created country: ${savedCountry.name}`);

            // Create states for this country
            for (const stateData of countryData.states) {
                const state = stateRepository.create({
                    name: stateData.name,
                    stateCode: stateData.stateCode,
                    location: createPoint(stateData.latitude, stateData.longitude),
                    status: Status.ACTIVE,
                    country: savedCountry
                });

                const savedState = await stateRepository.save(state);
                stateCount++;

                // Create cities for this state
                const cities = stateData.cities.map(cityData =>
                    cityRepository.create({
                        name: cityData.name,
                        location: createPoint(cityData.latitude, cityData.longitude),
                        status: Status.ACTIVE,
                        state: savedState,
                        countryId: savedCountry.id
                    })
                );

                if (cities.length > 0) {
                    await cityRepository.save(cities);
                    cityCount += cities.length;
                }
            }

            // Progress indicator
            if (countryCount % 10 === 0) {
                console.log(`📊 Progress: ${countryCount} countries, ${stateCount} states, ${cityCount} cities processed...`);
            }
        }

        console.log('\n🎉 Seeding completed successfully!');
        console.log(`📈 Summary:`);
        console.log(`   - Countries: ${countryCount}`);
        console.log(`   - States: ${stateCount}`);
        console.log(`   - Cities: ${cityCount}`);

    } catch (error) {
        console.error('❌ Error during seeding:', error);
        process.exit(1);
    }
}

// Only run if this file is executed directly
if (require.main === module) {
    seedCountriesStatesCities();
}

export { seedCountriesStatesCities };

