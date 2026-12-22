//! Rust fixture: traits, generics, lifetimes, macros, pattern matching.
use std::collections::HashMap;
use std::fmt::{self, Display};

const MAX_TEMP: f32 = 140.5;

#[derive(Debug, Clone, PartialEq)]
pub enum Origin {
    Ecuador,
    Ghana { region: String },
    Other(u32),
}

pub trait Roastable {
    fn roast(&mut self, temp: f32) -> Result<(), String>;
}

pub struct Batch<'a> {
    pub name: &'a str,
    weight: f64,
    origin: Origin,
}

impl<'a> Roastable for Batch<'a> {
    fn roast(&mut self, temp: f32) -> Result<(), String> {
        if temp > MAX_TEMP {
            return Err(format!("too hot: {temp}\u{00B0}C"));
        }
        self.weight *= 0.85;
        Ok(())
    }
}

impl Display for Batch<'_> {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} ({:.1} kg)", self.name, self.weight)
    }
}

fn main() {
    let mut counts: HashMap<&str, usize> = HashMap::new();
    let mut batch = Batch { name: "dark", weight: 2.0, origin: Origin::Other(7) };
    match &batch.origin {
        Origin::Ghana { region } if !region.is_empty() => println!("{region}"),
        Origin::Other(n @ 1..=9) => *counts.entry("other").or_insert(0) += *n as usize,
        _ => unreachable!(),
    }
    batch.roast(120.0).expect("roast failed");
    println!("{batch} {:?} {}", counts, true);
}
