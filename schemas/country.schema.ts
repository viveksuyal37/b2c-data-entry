import { IState } from '@/schemas';
import { Point } from 'typeorm';

export interface ICountryTimeZone {
    zoneName: string;
    gmtOffset: number;
    gmtOffsetName: string;
    abbreviation: string;
    tzName: string;
}

export interface ICountry {
    name: string;
    iso2: string;
    iso3: string;
    phoneCode: string;
    capital: string;
    currency: string;
    currencyName: string;
    currencySymbol: string;
    timezones: ICountryTimeZone[];
    location: Point;
    emoji: string;
    emojiUnicode: string;
    states: IState[];
}
