OPCIONS = -std=c++17 -Wall -Wextra

all: botiga.exe

botiga.exe: main.o Producte.o Cistella.o
	g++ -o botiga.exe main.o Producte.o Cistella.o

main.o: main.cc Producte.hh Cistella.hh
	g++ $(OPCIONS) -c main.cc

Cistella.o: Cistella.cc Cistella.hh Producte.hh
	g++ $(OPCIONS) -c Cistella.cc

Producte.o: Producte.cc Producte.hh
	g++ $(OPCIONS) -c Producte.cc

clean:
	rm -f *.o botiga.exe
