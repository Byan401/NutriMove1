/// <reference types="react-native" />

export {};

declare module 'react-native' {
  interface TextStyle {
    color?: string | number;
    backgroundColor?: string | number;
    fontSize?: number;
    fontWeight?:
      | 'normal'
      | 'bold'
      | '100'
      | '200'
      | '300'
      | '400'
      | '500'
      | '600'
      | '700'
      | '800'
      | '900'
      | number;
    lineHeight?: number;
    letterSpacing?: number;
    margin?: number;
    marginTop?: number;
    marginBottom?: number;
    marginLeft?: number;
    marginRight?: number;
    padding?: number;
    paddingTop?: number;
    paddingBottom?: number;
    paddingLeft?: number;
    paddingRight?: number;
    borderWidth?: number;
    borderColor?: string;
    borderRadius?: number;
    textAlign?: 'auto' | 'left' | 'right' | 'center' | 'justify';
    textTransform?: 'none' | 'capitalize' | 'uppercase' | 'lowercase';
  }
}
