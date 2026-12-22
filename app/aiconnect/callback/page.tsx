'use client';
import {useEffect} from 'react';
import {finishSignIn} from '@tensorpass/aiconnect/callback';
export default function Callback(){useEffect(()=>{finishSignIn()},[]);return <p>Returning to the product guide…</p>}
